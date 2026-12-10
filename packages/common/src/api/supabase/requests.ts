import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createQuoteRequestInputSchema,
  declineQuoteRequestInputSchema,
  sendMessageInputSchema,
  updateConversationsInputSchema,
} from '../../schemas';
import type { ConversationSummary, QuoteRequestSummary } from '../../types';
import { ApiError, type ApiClient, type Side } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  toBooking,
  toConversation,
  toMessage,
  toQuote,
  toProviderCard,
  toPublicUser,
  toQuoteRequest,
  type BookingRow,
  type CardRow,
  type ConversationRow,
  type MessageRow,
  type PublicUserJson,
  type QuoteRequestRow,
  type QuoteRow,
} from './mappers';

export type RequestsApi = Pick<
  ApiClient,
  | 'createQuoteRequest'
  | 'listQuoteRequests'
  | 'getQuoteRequest'
  | 'declineQuoteRequest'
  | 'cancelQuoteRequest'
  | 'listConversations'
  | 'listMessages'
  | 'sendMessage'
  | 'markConversationRead'
  | 'updateConversations'
  | 'subscribeToMessaging'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const requestNotFound = () => new ApiError(404, 'Demande introuvable.', 'quote_request_not_found');
const conversationNotFound = () =>
  new ApiError(404, 'Conversation introuvable.', 'conversation_not_found');

/** Une ligne de la vue my_quote_requests (tout est déjà assemblé en JSON par la base). */
interface MyQuoteRequestRow {
  id: string;
  side: Side;
  request: QuoteRequestRow;
  provider: CardRow;
  client: PublicUserJson;
  conversation_id: string;
  latest_quote: QuoteRow | null;
}

/** Une ligne de la vue my_conversations. */
interface MyConversationRow {
  id: string;
  side: Side;
  conversation: ConversationRow;
  other_participant: PublicUserJson;
  provider_name: string;
  last_message: MessageRow | null;
  unread_count: number;
  archived: boolean;
  deleted_at: string | null;
}

function toSummary(row: MyQuoteRequestRow): QuoteRequestSummary {
  return {
    request: toQuoteRequest(row.request),
    provider: toProviderCard(row.provider),
    client: toPublicUser(row.client),
    latestQuote: row.latest_quote ? toQuote(row.latest_quote) : undefined,
    conversationId: row.conversation_id,
  };
}

function toConversationSummary(row: MyConversationRow): ConversationSummary {
  return {
    conversation: toConversation(row.conversation),
    otherParticipant: toPublicUser(row.other_participant),
    providerName: row.provider_name,
    lastMessage: row.last_message ? toMessage(row.last_message) : undefined,
    unreadCount: row.unread_count,
    archived: row.archived,
  };
}

/**
 * S5 : demandes de devis et messagerie. Les écritures sont des fonctions SQL (règles 3, 4
 * et 7, compteurs de non-lus) ; les lectures passent par les vues my_quote_requests et
 * my_conversations. Les nouveaux messages arrivent en direct (Supabase Realtime).
 */
export function requestsApi(supabase: SupabaseClient): RequestsApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
    return data.session;
  }

  /**
   * Comme le faux serveur, à chaque lecture : les demandes sans réponse depuis 7 jours
   * expirent et les réservations passées sont terminées (pg_cron le fera aussi en S11).
   */
  async function expireStale() {
    const [expired, completed] = await Promise.all([
      supabase.rpc('expire_stale_quote_requests'),
      supabase.rpc('complete_past_bookings'),
    ]);
    if (expired.error) throw fromDbError(expired.error);
    if (completed.error) throw fromDbError(completed.error);
  }

  async function callRequestFunction(name: string, args: Record<string, unknown>) {
    const { data, error } = await supabase.rpc(name, args).single<QuoteRequestRow>();
    if (error) throw fromDbError(error);
    return toQuoteRequest(data);
  }

  return {
    async createQuoteRequest(input) {
      await requireSession();
      const data = parseInput(createQuoteRequestInputSchema, input);
      if (!UUID.test(data.providerId)) {
        throw new ApiError(404, 'Prestataire introuvable.', 'provider_not_found');
      }
      const { data: row, error } = await supabase
        .rpc('create_quote_request', {
          p_provider_id: data.providerId,
          p_offering_id: data.offeringId ?? null,
          p_client_type: data.clientType,
          p_event_type: data.eventType,
          p_event_date: data.eventDate,
          p_event_city: data.eventCity,
          p_event_postal_code: data.eventPostalCode,
          p_guest_count: data.guestCount ?? null,
          p_budget_min: data.budgetMin ?? null,
          p_budget_max: data.budgetMax ?? null,
          p_message: data.message,
        })
        .single<QuoteRequestRow>();
      if (error) {
        // 23503 / 22P02 : la formule indiquée n'existe pas.
        if (error.code === '23503' || error.code === '22P02') {
          throw new ApiError(400, 'Formule inconnue.', 'invalid_input');
        }
        throw fromDbError(error);
      }
      return toQuoteRequest(row);
    },

    async listQuoteRequests(side) {
      await requireSession();
      await expireStale();
      const { data, error } = await supabase
        .from('my_quote_requests')
        .select('*')
        .eq('side', side)
        .order('updated_at', { ascending: false });
      if (error) throw fromDbError(error);
      return (data as MyQuoteRequestRow[]).map(toSummary);
    },

    async getQuoteRequest(id) {
      await requireSession();
      if (!UUID.test(id)) throw requestNotFound();
      await expireStale();
      const { data, error } = await supabase
        .from('my_quote_requests')
        .select('*')
        .eq('id', id)
        .maybeSingle<MyQuoteRequestRow>();
      if (error) throw fromDbError(error);
      // 404 aussi quand la demande existe mais n'est pas à toi : on ne dit pas qu'elle existe.
      if (!data) throw requestNotFound();
      const [quotes, booking] = await Promise.all([
        supabase
          .from('quotes')
          .select('*, lines:quote_lines(*)')
          .eq('quote_request_id', id)
          .order('version'),
        supabase.from('bookings').select('*').eq('quote_request_id', id).maybeSingle<BookingRow>(),
      ]);
      if (quotes.error) throw fromDbError(quotes.error);
      if (booking.error) throw fromDbError(booking.error);
      return {
        ...toSummary(data),
        quotes: (quotes.data as QuoteRow[]).map(toQuote),
        booking: booking.data ? toBooking(booking.data) : undefined,
      };
    },

    async declineQuoteRequest(id, input) {
      await requireSession();
      if (!UUID.test(id)) throw requestNotFound();
      const { reason } = parseInput(declineQuoteRequestInputSchema, input);
      return callRequestFunction('decline_quote_request', { p_request_id: id, p_reason: reason });
    },

    async cancelQuoteRequest(id) {
      await requireSession();
      if (!UUID.test(id)) throw requestNotFound();
      return callRequestFunction('cancel_quote_request', { p_request_id: id });
    },

    async listConversations(side) {
      await requireSession();
      const { data, error } = await supabase
        .from('my_conversations')
        .select('*')
        .eq('side', side)
        .order('last_message_at', { ascending: false });
      if (error) throw fromDbError(error);
      return (data as MyConversationRow[]).map(toConversationSummary);
    },

    async listMessages(conversationId) {
      await requireSession();
      if (!UUID.test(conversationId)) throw conversationNotFound();
      const conversation = await supabase
        .from('my_conversations')
        .select('id, deleted_at')
        .eq('id', conversationId)
        .maybeSingle<Pick<MyConversationRow, 'id' | 'deleted_at'>>();
      if (conversation.error) throw fromDbError(conversation.error);
      let query = supabase.from('messages').select('*').eq('conversation_id', conversationId);
      if (conversation.data?.deleted_at) {
        // Supprimée puis revenue : seulement les messages d'après la suppression.
        query = query.gt('created_at', conversation.data.deleted_at);
      } else if (!conversation.data) {
        // Pas dans ma liste : soit pas à moi (404), soit supprimée sans nouveau message (fil vide).
        const own = await supabase
          .from('conversations')
          .select('id')
          .eq('id', conversationId)
          .maybeSingle();
        if (own.error) throw fromDbError(own.error);
        if (!own.data) throw conversationNotFound();
        return [];
      }
      const { data, error } = await query.order('created_at').order('id');
      if (error) throw fromDbError(error);
      return (data as MessageRow[]).map(toMessage);
    },

    async sendMessage(conversationId, input) {
      await requireSession();
      if (!UUID.test(conversationId)) throw conversationNotFound();
      const { body } = parseInput(sendMessageInputSchema, input);
      const { data, error } = await supabase
        .rpc('send_message', { p_conversation_id: conversationId, p_body: body })
        .single<MessageRow>();
      if (error) throw fromDbError(error);
      return toMessage(data);
    },

    async markConversationRead(conversationId) {
      await requireSession();
      if (!UUID.test(conversationId)) throw conversationNotFound();
      const { error } = await supabase.rpc('mark_conversation_read', {
        p_conversation_id: conversationId,
      });
      if (error) throw fromDbError(error);
    },

    async updateConversations(ids, action) {
      await requireSession();
      const data = parseInput(updateConversationsInputSchema, { ids, action });
      if (!data.ids.every((conversationId) => UUID.test(conversationId))) {
        throw conversationNotFound();
      }
      const { error } = await supabase.rpc('update_my_conversations', {
        p_ids: data.ids,
        p_action: data.action,
      });
      if (error) throw fromDbError(error);
    },

    subscribeToMessaging(onChange) {
      // Chaque message ajouté ou lu dans MES conversations (la base filtre avec ses règles
      // d'accès) déclenche onChange : l'écran recharge alors la liste et le fil.
      const channel = supabase
        .channel(`messagerie-${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () =>
          onChange(),
        )
        .subscribe();
      return () => {
        void supabase.removeChannel(channel);
      };
    },
  };
}
