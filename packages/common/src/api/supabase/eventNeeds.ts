import type { SupabaseClient } from '@supabase/supabase-js';
import { eventNeedInputSchema, eventProposalInputSchema } from '../../schemas';
import type { EventNeedInput } from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  CARD_COLUMNS,
  toEventNeed,
  toEventProposal,
  toOpportunity,
  toProviderCard,
  type CardRow,
  type EventNeedRow,
  type EventProposalRow,
  type OpportunityRow,
} from './mappers';

type EventNeedsApi = Pick<
  ApiClient,
  | 'listEventNeeds'
  | 'createEventNeed'
  | 'updateEventNeed'
  | 'closeEventNeed'
  | 'listNeedProposals'
  | 'declineEventProposal'
  | 'listOpportunities'
  | 'getOpportunity'
  | 'listMyProposals'
  | 'sendEventProposal'
  | 'withdrawEventProposal'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const eventNotFound = () => new ApiError(404, 'Événement introuvable.', 'event_not_found');
const needNotFound = () => new ApiError(404, 'Besoin introuvable.', 'need_not_found');
const proposalNotFound = () => new ApiError(404, 'Proposition introuvable.', 'proposal_not_found');
const unknownCategory = () => new ApiError(400, 'Catégorie inconnue.', 'invalid_input');

/** `event_proposals(count)` : la RLS ne laisse voir au client que les propositions à lire. */
const NEED_COLUMNS =
  'id, event_id, category_id, title, description, budget_min, budget_max, show_budget, closes_on, lat, lng, status, created_at, updated_at, event_proposals(count)';
const PROPOSAL_COLUMNS =
  'id, need_id, provider_id, message, price_from, status, quote_request_id, sent_at, created_at, updated_at';

/** Les colonnes écrites depuis le formulaire (validé par le même schéma que le faux serveur). */
function needColumns(input: EventNeedInput) {
  const need = parseInput(eventNeedInputSchema, input);
  if (!UUID.test(need.categoryId)) throw unknownCategory();
  return {
    category_id: need.categoryId,
    title: need.title,
    description: need.description,
    budget_min: need.budgetMin ?? null,
    budget_max: need.budgetMax ?? null,
    show_budget: need.showBudget,
    closes_on: need.closesOn,
    lat: need.location?.lat ?? null,
    lng: need.location?.lng ?? null,
  };
}

/**
 * « Publier un besoin ». Le client passe par les tables (RLS + trigger) ; le prestataire par des
 * fonctions SQL, qui ne renvoient que ce qu'il a le droit de voir d'un besoin.
 */
export function eventNeedsApi(supabase: SupabaseClient): EventNeedsApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
  }

  /** L'événement doit être le mien et ne pas être supprimé : sinon 404, comme le faux serveur. */
  async function requireMyEvent(eventId: string) {
    await requireSession();
    if (!UUID.test(eventId)) throw eventNotFound();
    const { data, error } = await supabase
      .from('events')
      .select('id')
      .eq('id', eventId)
      .is('deleted_at', null)
      .maybeSingle();
    if (error) throw fromDbError(error);
    if (!data) throw eventNotFound();
  }

  async function changeNeed(eventId: string, needId: string, columns: Record<string, unknown>) {
    if (!UUID.test(needId)) throw needNotFound();
    const { data, error } = await supabase
      .from('event_needs')
      .update(columns)
      .eq('event_id', eventId)
      .eq('id', needId)
      .select(NEED_COLUMNS)
      .maybeSingle<EventNeedRow>();
    if (error) throw fromDbError(error);
    if (!data) throw needNotFound();
    return toEventNeed(data);
  }

  async function callForOpportunities(name: 'list_opportunities' | 'list_my_proposals') {
    await requireSession();
    const { data, error } = await supabase.rpc(name);
    if (error) throw fromDbError(error);
    return (data as OpportunityRow[]).map(toOpportunity);
  }

  return {
    async listEventNeeds(eventId) {
      await requireMyEvent(eventId);
      const { data, error } = await supabase
        .from('event_needs')
        .select(NEED_COLUMNS)
        .eq('event_id', eventId)
        .order('created_at')
        .order('id');
      if (error) throw fromDbError(error);
      return (data as EventNeedRow[]).map(toEventNeed);
    },

    async createEventNeed(eventId, input) {
      await requireMyEvent(eventId);
      const { data, error } = await supabase
        .from('event_needs')
        .insert({ event_id: eventId, ...needColumns(input) })
        .select(NEED_COLUMNS)
        .single<EventNeedRow>();
      if (error) throw fromDbError(error);
      return toEventNeed(data);
    },

    async updateEventNeed(eventId, needId, input) {
      await requireMyEvent(eventId);
      return changeNeed(eventId, needId, needColumns(input));
    },

    async closeEventNeed(eventId, needId) {
      await requireMyEvent(eventId);
      return changeNeed(eventId, needId, { status: 'closed' });
    },

    async listNeedProposals(eventId, needId) {
      await requireMyEvent(eventId);
      if (!UUID.test(needId)) throw needNotFound();
      const { data: need, error: needError } = await supabase
        .from('event_needs')
        .select(`id, event_proposals(${PROPOSAL_COLUMNS})`)
        .eq('event_id', eventId)
        .eq('id', needId)
        .order('sent_at', { referencedTable: 'event_proposals', ascending: false })
        .maybeSingle<{ id: string; event_proposals: EventProposalRow[] }>();
      if (needError) throw fromDbError(needError);
      if (!need) throw needNotFound();
      const proposals = need.event_proposals.map(toEventProposal);
      if (proposals.length === 0) return [];
      const { data: cards, error } = await supabase
        .from('public_providers')
        .select(CARD_COLUMNS)
        .in(
          'id',
          proposals.map((p) => p.providerId),
        );
      if (error) throw fromDbError(error);
      const byId = new Map((cards as unknown as CardRow[]).map((row) => [row.id, row]));
      return proposals.flatMap((proposal) => {
        const card = byId.get(proposal.providerId);
        return card ? [{ proposal, provider: toProviderCard(card) }] : [];
      });
    },

    async declineEventProposal(eventId, needId, proposalId) {
      await requireSession();
      if (!UUID.test(eventId)) throw eventNotFound();
      if (!UUID.test(needId)) throw needNotFound();
      if (!UUID.test(proposalId)) throw proposalNotFound();
      const { error } = await supabase.rpc('decline_event_proposal', {
        p_event_id: eventId,
        p_need_id: needId,
        p_proposal_id: proposalId,
      });
      if (error) throw fromDbError(error);
    },

    listOpportunities: () => callForOpportunities('list_opportunities'),
    listMyProposals: () => callForOpportunities('list_my_proposals'),

    async getOpportunity(needId) {
      await requireSession();
      if (!UUID.test(needId)) throw needNotFound();
      const { data, error } = await supabase.rpc('get_opportunity', { p_need_id: needId });
      if (error) throw fromDbError(error);
      return toOpportunity(data as OpportunityRow);
    },

    async sendEventProposal(needId, input) {
      await requireSession();
      const proposal = parseInput(eventProposalInputSchema, input);
      if (!UUID.test(needId)) throw needNotFound();
      const { data, error } = await supabase.rpc('send_event_proposal', {
        p_need_id: needId,
        p_message: proposal.message,
        p_price_from: proposal.priceFrom ?? null,
      });
      if (error) throw fromDbError(error);
      return toEventProposal(data as EventProposalRow);
    },

    async withdrawEventProposal(needId) {
      await requireSession();
      if (!UUID.test(needId)) throw proposalNotFound();
      const { error } = await supabase.rpc('withdraw_event_proposal', { p_need_id: needId });
      if (error) throw fromDbError(error);
    },
  };
}
