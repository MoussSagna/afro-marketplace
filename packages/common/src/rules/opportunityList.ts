import type { Opportunity } from '../types';
import { daysBetween } from '../utils/dates';

/*
 * « Opportunités » du prestataire : nouveauté, délai, état de sa proposition et tri, les mêmes sur le site et dans
 * l'app. `today` : le jour à l'écran (« 2026-12-26 »).
 */

/** Un besoin est « Nouveau » pendant ses trois premiers jours. */
const NEW_FOR_DAYS = 3;

export const isNewOpportunity = ({ createdAt }: Pick<Opportunity, 'createdAt'>, today: string) =>
  daysBetween(createdAt.slice(0, 10), today) < NEW_FOR_DAYS;

/** Où en est le besoin : pourvu, terminé, son dernier jour, ou encore `days` jours. */
export type OpportunityDeadline = { state: 'filled' | 'over' | 'lastDay' } | OpportunityDaysLeft;
type OpportunityDaysLeft = { state: 'daysLeft'; days: number };

export function opportunityDeadline(
  { closesOn, isOpen, isFilled }: Pick<Opportunity, 'closesOn' | 'isOpen' | 'isFilled'>,
  today: string,
): OpportunityDeadline {
  if (isFilled) return { state: 'filled' };
  if (!isOpen) return { state: 'over' };
  const days = daysBetween(today, closesOn);
  return days <= 0 ? { state: 'lastDay' } : { state: 'daysLeft', days };
}

/** L'état de ma proposition. Un devis demandé passe avant l'état du besoin. */
export type MyProposalState = 'declined' | 'quoteAsked' | 'needFilled' | 'needClosed' | 'sent';

export function myProposalState({
  myProposal,
  isOpen,
  isFilled,
}: Pick<Opportunity, 'myProposal' | 'isOpen' | 'isFilled'>): MyProposalState {
  if (myProposal?.status === 'declined') return 'declined';
  if (myProposal?.quoteRequestId) return 'quoteAsked';
  if (isFilled) return 'needFilled';
  return isOpen ? 'sent' : 'needClosed';
}

/** Les tris de « Pour moi », dans l'ordre du menu. */
export const OPPORTUNITY_SORT_ORDER = ['recent', 'date', 'distance'] as const;
export type OpportunitySort = (typeof OPPORTUNITY_SORT_ORDER)[number];

/** Sans distance connue, une opportunité passe après les autres. */
export function sortOpportunities(
  items: readonly Opportunity[],
  sort: OpportunitySort,
): Opportunity[] {
  const distance = (o: Opportunity) => o.distanceKm ?? Number.MAX_SAFE_INTEGER;
  return [...items].sort(
    (a, b) =>
      (sort === 'date' && a.eventDate.localeCompare(b.eventDate)) ||
      (sort === 'distance' && distance(a) - distance(b)) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}
