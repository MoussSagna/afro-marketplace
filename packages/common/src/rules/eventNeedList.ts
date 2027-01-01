import type {
  Category,
  EventNeed,
  EventNeedSummary,
  PlannedEvent,
  ReceivedProposal,
} from '../types';
import { isNeedOpen } from './eventNeed';

/*
 * « Mes besoins publiés » et les propositions reçues : état et tri, les mêmes sur le site et dans l'app.
 * `today` : le jour de l'appareil (« 2026-12-26 »).
 */

type NeedEvent = Pick<PlannedEvent, 'date' | 'deletedAt'>;

/** `expired` : pas fermé par le client, mais la date limite (ou l'événement) est passée. */
export type NeedState = 'open' | 'expired' | 'closed' | 'filled';

export function needState(
  need: Pick<EventNeed, 'status' | 'closesOn'>,
  event: NeedEvent,
  today: string,
): NeedState {
  if (need.status !== 'open') return need.status;
  return isNeedOpen(need, event, today) ? 'open' : 'expired';
}

/** Les besoins ouverts d'abord, puis du plus récent au plus ancien. */
export function sortNeeds(
  needs: readonly EventNeedSummary[],
  event: NeedEvent,
  today: string,
): EventNeedSummary[] {
  return [...needs].sort(
    (a, b) =>
      Number(isNeedOpen(b, event, today)) - Number(isNeedOpen(a, event, today)) ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

/** La famille d'une sous-catégorie (« DJ » → « Musique & animation »), pour son icône et « À trouver ». */
export function groupOfCategory(
  categoryId: string,
  categories: readonly Category[],
): Category | undefined {
  const category = categories.find((c) => c.id === categoryId);
  return category?.parentId ? categories.find((c) => c.id === category.parentId) : category;
}

/** Les familles « À trouver », sans celles dont un besoin est en ligne (elles sont dans « Mes besoins publiés »). */
export function groupsWithoutOpenNeed(
  groups: readonly Category[],
  needs: readonly EventNeedSummary[],
  event: NeedEvent,
  categories: readonly Category[],
  today: string,
): Category[] {
  const published = new Set(
    needs
      .filter((need) => isNeedOpen(need, event, today))
      .map((need) => groupOfCategory(need.categoryId, categories)?.id),
  );
  return groups.filter((group) => !published.has(group.id));
}

/** Les tris des propositions reçues, dans l'ordre du menu. */
export const PROPOSAL_SORT_ORDER = ['recent', 'price', 'rating'] as const;
export type ProposalSort = (typeof PROPOSAL_SORT_ORDER)[number];

/** Trie les propositions reçues ; sans prix, une proposition passe après les autres. */
export function sortProposals(
  received: readonly ReceivedProposal[],
  sort: ProposalSort,
): ReceivedProposal[] {
  const price = (r: ReceivedProposal) => r.proposal.priceFrom ?? Number.MAX_SAFE_INTEGER;
  return [...received].sort(
    (a, b) =>
      (sort === 'price' && price(a) - price(b)) ||
      (sort === 'rating' && b.provider.ratingAverage - a.provider.ratingAverage) ||
      b.proposal.sentAt.localeCompare(a.proposal.sentAt),
  );
}
