import {
  isNeedOpen,
  type Category,
  type EventNeedSummary,
  type PlannedEvent,
  type ReceivedProposal,
} from '@afro/common';
import { formatDayMonth } from '@/lib/dates';
import { plural, todayInParis } from './eventDisplay';

/*
 * L'affichage des besoins publiés d'un événement (« Publier un besoin ») : adresses, état, tri des propositions.
 */

/** La page d'un besoin (ses propositions). */
export const needUrl = (eventId: string, needId: string) =>
  `/evenements/${eventId}/besoins/${needId}`;

/** Le formulaire « Publier un besoin ». `prestation` : le slug d'une famille ou d'une sous-catégorie déjà choisie. */
export function publishNeedUrl(eventId: string, prestation?: string): string {
  const query = prestation ? `?${new URLSearchParams({ prestation })}` : '';
  return `/evenements/${eventId}/besoins/nouveau${query}`;
}

/** La famille d'une sous-catégorie (« DJ » → « Musique & animation »), pour son icône et « À trouver ». */
export function groupOfCategory(
  categoryId: string,
  categories: readonly Category[],
): Category | undefined {
  const category = categories.find((c) => c.id === categoryId);
  return category?.parentId ? categories.find((c) => c.id === category.parentId) : category;
}

type NeedEvent = Pick<PlannedEvent, 'date' | 'deletedAt'>;

/** Le besoin reçoit-il encore des propositions aujourd'hui ? */
export const isOpenToday = (need: EventNeedSummary, event: NeedEvent) =>
  isNeedOpen(need, event, todayInParis());

/** « Jusqu’au 10 janv. », « Date limite passée », « Fermé » ou « Pourvu » (devis accepté). */
export function needDeadlineLabel(need: EventNeedSummary, event: NeedEvent): string {
  if (need.status === 'filled') return 'Pourvu';
  if (need.status === 'closed') return 'Fermé';
  return isOpenToday(need, event)
    ? `Jusqu’au ${formatDayMonth(need.closesOn)}`
    : 'Date limite passée';
}

/** « 3 propositions » ; à zéro, « En attente » tant que le besoin est ouvert. */
export function proposalCountLabel(need: EventNeedSummary, event: NeedEvent): string {
  if (need.proposalCount > 0) return plural(need.proposalCount, 'proposition');
  return isOpenToday(need, event) ? 'En attente de propositions' : 'Aucune proposition';
}

/** Les besoins ouverts d'abord, puis du plus récent au plus ancien. */
export const sortNeeds = (needs: readonly EventNeedSummary[], event: NeedEvent) =>
  [...needs].sort(
    (a, b) =>
      Number(isOpenToday(b, event)) - Number(isOpenToday(a, event)) ||
      b.createdAt.localeCompare(a.createdAt),
  );

export const PROPOSAL_SORTS = [
  { id: 'recent', label: 'Les plus récentes' },
  { id: 'price', label: 'Prix croissant' },
  { id: 'rating', label: 'Mieux notés' },
] as const;
export type ProposalSort = (typeof PROPOSAL_SORTS)[number]['id'];

/** Trie les propositions reçues ; sans prix, une proposition passe après les autres. */
export function sortProposals(received: readonly ReceivedProposal[], sort: ProposalSort) {
  const price = (r: ReceivedProposal) => r.proposal.priceFrom ?? Number.MAX_SAFE_INTEGER;
  return [...received].sort(
    (a, b) =>
      (sort === 'price' && price(a) - price(b)) ||
      (sort === 'rating' && b.provider.ratingAverage - a.provider.ratingAverage) ||
      b.proposal.sentAt.localeCompare(a.proposal.sentAt),
  );
}
