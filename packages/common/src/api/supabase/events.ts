import type { SupabaseClient } from '@supabase/supabase-js';
import {
  budgetRangeOf,
  buildEventQuoteMessage,
  canRequestEventQuote,
  computeEventProviderStatus,
  computeEventStatus,
  countEventProviders,
  toQuoteEventType,
} from '../../rules';
import {
  addEventProviderInputSchema,
  eventInputSchema,
  requestEventQuotesInputSchema,
  setEventProviderRetainedInputSchema,
} from '../../schemas';
import type {
  EventDetails,
  EventInput,
  QuoteRequestStatus,
  RequestEventQuotesResult,
} from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  toEvent,
  toEventProvider,
  toProviderCard,
  type CardRow,
  type EventProviderRow,
  type EventRow,
} from './mappers';

export type EventsApi = Pick<
  ApiClient,
  | 'listEvents'
  | 'getEvent'
  | 'createEvent'
  | 'updateEvent'
  | 'deleteEvent'
  | 'restoreEvent'
  | 'addEventProvider'
  | 'removeEventProvider'
  | 'requestEventQuotes'
  | 'setEventProviderRetained'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const eventNotFound = () => new ApiError(404, 'Événement introuvable.', 'event_not_found');
const linkNotFound = () =>
  new ApiError(404, 'Ce prestataire n’est pas dans l’événement.', 'event_provider_not_found');

/** Une ligne de la vue my_events : l'événement et ses prestataires, assemblés par la base. */
interface MyEventRow {
  id: string;
  event: EventRow;
  providers: {
    link: EventProviderRow;
    request_status: QuoteRequestStatus | null;
    provider: CardRow;
  }[];
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Les statuts ne sont pas stockés : on les calcule ici avec les MÊMES règles que le faux
 * serveur (computeEventProviderStatus, computeEventStatus, countEventProviders).
 */
function toDetails(row: MyEventRow): EventDetails {
  const event = toEvent(row.event);
  const providers = row.providers.map((p) => ({
    link: toEventProvider(p.link),
    status: computeEventProviderStatus({
      retained: p.link.retained,
      quoteRequestStatus: p.request_status ?? undefined,
    }),
    provider: toProviderCard(p.provider),
  }));
  const statuses = providers.map((p) => p.status);
  return {
    event,
    providerIds: providers.map((p) => p.link.providerId),
    status: computeEventStatus(event, statuses, today()),
    counts: countEventProviders(statuses),
    providers,
  };
}

/** Les colonnes écrites depuis le formulaire (création et modification). */
function eventColumns(input: EventInput) {
  return {
    type: input.type,
    name: input.name,
    date: input.date,
    city: input.city,
    postal_code: input.postalCode,
    guest_count: input.guestCount,
    budget: input.budget ?? null,
    description: input.description ?? '',
  };
}

/**
 * S8 : le planificateur d'événements. Les événements et leurs prestataires s'écrivent
 * directement (droits par ligne) ; « Demander les devis » et « Retenir » passent par des
 * fonctions SQL qui vérifient le statut du prestataire.
 */
export function eventsApi(supabase: SupabaseClient): EventsApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
    return data.session;
  }

  /** Comme le faux serveur : les demandes sans réponse depuis 7 jours expirent avant une lecture. */
  async function expireStale() {
    const { error } = await supabase.rpc('expire_stale_quote_requests');
    if (error) throw fromDbError(error);
  }

  /** Un de MES événements, non supprimé (sinon 404). */
  async function readEvent(eventId: string): Promise<EventDetails> {
    if (!UUID.test(eventId)) throw eventNotFound();
    const { data, error } = await supabase
      .from('my_events')
      .select('*')
      .eq('id', eventId)
      .is('deleted_at', null)
      .maybeSingle<MyEventRow>();
    if (error) throw fromDbError(error);
    if (!data) throw eventNotFound();
    return toDetails(data);
  }

  return {
    async listEvents() {
      await requireSession();
      await expireStale();
      const { data, error } = await supabase
        .from('my_events')
        .select('*')
        .is('deleted_at', null)
        .order('date');
      if (error) throw fromDbError(error);
      return (data as MyEventRow[]).map((row) => {
        const { event, providerIds, status, counts } = toDetails(row);
        return { event, providerIds, status, counts };
      });
    },

    async getEvent(eventId) {
      await requireSession();
      await expireStale();
      return readEvent(eventId);
    },

    async createEvent(input) {
      await requireSession();
      const data = parseInput(eventInputSchema, input);
      // La date passée est refusée par la base (422 date_in_past).
      const { data: row, error } = await supabase
        .from('events')
        .insert(eventColumns(data))
        .select('*')
        .single<EventRow>();
      if (error) throw fromDbError(error);
      return toEvent(row);
    },

    async updateEvent(eventId, input) {
      await requireSession();
      if (!UUID.test(eventId)) throw eventNotFound();
      const data = parseInput(eventInputSchema, input);
      const { data: row, error } = await supabase
        .from('events')
        .update(eventColumns(data))
        .eq('id', eventId)
        .is('deleted_at', null)
        .select('*')
        .maybeSingle<EventRow>();
      if (error) throw fromDbError(error);
      if (!row) throw eventNotFound();
      return toEvent(row);
    },

    async deleteEvent(eventId) {
      await requireSession();
      if (!UUID.test(eventId)) throw eventNotFound();
      const { data, error } = await supabase
        .from('events')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', eventId)
        .is('deleted_at', null)
        .select('id');
      if (error) throw fromDbError(error);
      if (data.length === 0) throw eventNotFound();
    },

    async restoreEvent(eventId) {
      await requireSession();
      if (!UUID.test(eventId)) throw eventNotFound();
      const { data, error } = await supabase
        .from('events')
        .update({ deleted_at: null })
        .eq('id', eventId)
        .select('*')
        .maybeSingle<EventRow>();
      if (error) throw fromDbError(error);
      if (!data) throw eventNotFound();
      return toEvent(data);
    },

    async addEventProvider(eventId, providerId) {
      await requireSession();
      await readEvent(eventId);
      parseInput(addEventProviderInputSchema, { providerId });
      if (!UUID.test(providerId)) {
        throw new ApiError(404, 'Prestataire introuvable.', 'provider_not_found');
      }
      // Publié, pas le sien, pas deux fois : vérifié par la base (trigger).
      const { data, error } = await supabase
        .from('event_providers')
        .insert({ event_id: eventId, provider_id: providerId })
        .select('*')
        .single<EventProviderRow>();
      if (error) throw fromDbError(error);
      return toEventProvider(data);
    },

    async removeEventProvider(eventId, providerId) {
      await requireSession();
      await readEvent(eventId);
      if (!UUID.test(providerId)) throw linkNotFound();
      // Seule l'association disparaît : une demande déjà envoyée reste dans « Mes demandes ».
      const { data, error } = await supabase
        .from('event_providers')
        .delete()
        .eq('event_id', eventId)
        .eq('provider_id', providerId)
        .select('id');
      if (error) throw fromDbError(error);
      if (data.length === 0) throw linkNotFound();
    },

    async requestEventQuotes(eventId, input) {
      await requireSession();
      await expireStale();
      const details = await readEvent(eventId);
      const data = parseInput(requestEventQuotesInputSchema, input);

      const result: RequestEventQuotesResult = { sent: [], failed: [] };
      const message = buildEventQuoteMessage(details.event, data.message);
      const { budgetMin, budgetMax } = budgetRangeOf(details.event.budget);
      // Une vraie demande par prestataire : un refus n'empêche pas les autres de partir.
      for (const providerId of new Set(data.providerIds)) {
        const current = details.providers.find((p) => p.link.providerId === providerId);
        if (!current) {
          result.failed.push({
            providerId,
            code: 'not_in_event',
            message: 'Ce prestataire n’est pas dans l’événement.',
          });
          continue;
        }
        if (!canRequestEventQuote(current.status)) {
          result.failed.push({
            providerId,
            code: 'already_requested',
            message: 'Une demande de devis est déjà en cours.',
          });
          continue;
        }
        const { data: link, error } = await supabase
          .rpc('request_event_quote', {
            p_event_id: eventId,
            p_provider_id: providerId,
            p_event_type: toQuoteEventType(details.event.type),
            p_message: message,
            p_budget_min: budgetMin ?? null,
            p_budget_max: budgetMax ?? null,
          })
          .single<EventProviderRow>();
        if (error) {
          const { code, message: reason } = fromDbError(error);
          result.failed.push({ providerId, code: code ?? 'error', message: reason });
          continue;
        }
        result.sent.push({ providerId, quoteRequestId: link.quote_request_id! });
      }
      return result;
    },

    async setEventProviderRetained(eventId, providerId, retained) {
      await requireSession();
      if (!UUID.test(eventId)) throw eventNotFound();
      if (!UUID.test(providerId)) throw linkNotFound();
      const input = parseInput(setEventProviderRetainedInputSchema, { retained });
      const { data, error } = await supabase
        .rpc('set_event_provider_retained', {
          p_event_id: eventId,
          p_provider_id: providerId,
          p_retained: input.retained,
        })
        .single<EventProviderRow>();
      if (error) throw fromDbError(error);
      return toEventProvider(data);
    },
  };
}
