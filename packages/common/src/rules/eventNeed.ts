import {
  EVENT_NEEDS_OPEN_MAX,
  NEED_PROPOSALS_MAX,
  PROPOSALS_PER_DAY_MAX,
  eventNeedMessages,
} from '../schemas/eventNeed';
import type {
  EventNeed,
  EventProposal,
  EventProposalStatus,
  GuestRange,
  PlannedEvent,
  ProviderProfile,
} from '../types';
import { distanceKm } from '../utils/distance';
import { allow, deny, type RuleResult } from './ruleResult';

/*
 * « Publier un besoin » : règles pures (pas de réseau, pas d'horloge), partagées par le faux serveur
 * et les écrans. La base applique les mêmes (migration 20261225100000_besoins_evenement.sql).
 */

type NeedEvent = Pick<PlannedEvent, 'date' | 'city' | 'postalCode' | 'deletedAt'>;
type NeedProvider = Pick<
  ProviderProfile,
  'status' | 'categoryIds' | 'city' | 'postalCode' | 'location' | 'travelRadiusKm'
>;

/** La date limite : entre aujourd'hui et le jour de l'événement. */
export function isValidNeedDeadline(closesOn: string, eventDate: string, today: string): boolean {
  return closesOn >= today && closesOn <= eventDate;
}

/** Peut-on publier un besoin de plus dans cet événement ? */
export function canPublishNeed(
  input: { closesOn: string },
  context: { eventDate: string; openNeeds: number; today: string },
): RuleResult<'invalid_deadline' | 'too_many_needs'> {
  if (!isValidNeedDeadline(input.closesOn, context.eventDate, context.today)) {
    return deny('invalid_deadline', eventNeedMessages.deadlineRange);
  }
  if (context.openNeeds >= EVENT_NEEDS_OPEN_MAX) {
    return deny('too_many_needs', `${EVENT_NEEDS_OPEN_MAX} besoins ouverts maximum par événement.`);
  }
  return allow();
}

/** Le besoin reçoit-il encore des propositions ? */
export function isNeedOpen(
  need: Pick<EventNeed, 'status' | 'closesOn'>,
  event: Pick<NeedEvent, 'date' | 'deletedAt'>,
  today: string,
): boolean {
  return (
    need.status === 'open' && need.closesOn >= today && event.date >= today && !event.deletedAt
  );
}

const plainCity = (city: string) =>
  city
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Le département d'un code postal : « 75011 » → « 75 », « 97110 » → « 971 » (outre-mer). */
const departmentOf = (postalCode: string) =>
  postalCode.slice(0, postalCode.startsWith('97') ? 3 : 2);

/**
 * Le prestataire va-t-il jusqu'à l'événement ? Dans sa ville : toujours. Sinon, l'événement doit être
 * dans son rayon de déplacement. Si un des deux lieux n'a pas de coordonnées, on se rabat sur le
 * département : sans ça, un prestataire sans coordonnées ne verrait jamais les villes voisines.
 */
export function coversEvent(
  provider: Pick<NeedProvider, 'city' | 'postalCode' | 'location' | 'travelRadiusKm'>,
  event: Pick<NeedEvent, 'city' | 'postalCode'>,
  eventLocation: EventNeed['location'],
): boolean {
  if (provider.city && plainCity(provider.city) === plainCity(event.city)) return true;
  if (provider.location && eventLocation) {
    return distanceKm(provider.location, eventLocation) <= provider.travelRadiusKm;
  }
  return (
    provider.postalCode !== '' &&
    departmentOf(provider.postalCode) === departmentOf(event.postalCode)
  );
}

/** Ce besoin concerne-t-il ce prestataire ? Profil publié, bonne catégorie, assez près. */
export function canSeeNeed(
  provider: NeedProvider,
  need: Pick<EventNeed, 'categoryId' | 'location'>,
  event: Pick<NeedEvent, 'city' | 'postalCode'>,
): boolean {
  return (
    provider.status === 'published' &&
    provider.categoryIds.includes(need.categoryId) &&
    coversEvent(provider, event, need.location)
  );
}

export type SendProposalRefusal =
  'already_proposed' | 'need_closed' | 'provider_unavailable' | 'need_full' | 'too_many_proposals';

/** « Me proposer » : à vérifier une fois qu'on sait que le besoin concerne le prestataire. */
export function canSendProposal(context: {
  /** Le statut de ma proposition précédente sur ce besoin, s'il y en a une. */
  previousStatus?: EventProposalStatus;
  isOpen: boolean;
  isAvailable: boolean;
  /** Propositions déjà reçues par le besoin (ni déclinées, ni retirées). */
  proposalCount: number;
  /** Propositions que j'ai envoyées aujourd'hui. */
  sentToday: number;
}): RuleResult<SendProposalRefusal> {
  if (context.previousStatus === 'sent' || context.previousStatus === 'declined') {
    return deny('already_proposed', 'Tu as déjà répondu à ce besoin.');
  }
  if (!context.isOpen) {
    return deny('need_closed', 'Ce besoin ne reçoit plus de propositions.');
  }
  if (!context.isAvailable) {
    return deny('provider_unavailable', 'Tu n’es pas disponible à cette date.');
  }
  if (context.proposalCount >= NEED_PROPOSALS_MAX) {
    return deny('need_full', 'Ce besoin a déjà reçu assez de propositions.');
  }
  if (context.sentToday >= PROPOSALS_PER_DAY_MAX) {
    return deny(
      'too_many_proposals',
      `${PROPOSALS_PER_DAY_MAX} propositions maximum par jour. Reviens demain.`,
    );
  }
  return allow();
}

/** Le nombre d'invités montré aux prestataires (« 150 » → « 100 à 200 »). */
export function guestRangeOf(guestCount: number): GuestRange {
  if (guestCount <= 50) return 'up_to_50';
  if (guestCount <= 100) return '50_100';
  if (guestCount <= 200) return '100_200';
  if (guestCount <= 400) return '200_400';
  return 'over_400';
}

/**
 * Le client accepte un devis : quel besoin est « Pourvu » ? Celui de la proposition dont vient la demande. Si le
 * prestataire s'était proposé pour plusieurs besoins de l'événement, on ne devine pas : le client ferme lui-même.
 */
export function filledNeedId(
  proposals: readonly Pick<EventProposal, 'needId' | 'quoteRequestId'>[],
  quoteRequestId: string,
): string | undefined {
  const linked = proposals.filter((p) => p.quoteRequestId === quoteRequestId);
  return linked.length === 1 ? linked[0]!.needId : undefined;
}
