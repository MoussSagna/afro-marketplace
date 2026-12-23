import {
  EVENT_GUEST_FILTER_LABELS,
  EVENT_GUEST_SORT_LABELS,
  EVENT_GUEST_STATUS_ORDER,
  GUEST_SORT_ORDER,
  type EventGuest,
  type EventGuestStatus,
} from '@afro/common';
import { CircleCheck, CircleX, Clock3, type LucideIcon } from 'lucide-react';
import type { StatusTone } from './eventDisplay';

/*
 * L'affichage de l'onglet « Invités » du site : libellés, pages du tableau, sélection. La recherche, les filtres
 * et le tri sont communs avec l'app (`rules/eventGuestList.ts` dans @afro/common).
 */

/** La réponse d'un invité : couleur + icône + texte (jamais la couleur seule). */
export const GUEST_STATUS_DISPLAY: Record<
  EventGuestStatus,
  { tone: StatusTone; icon: LucideIcon }
> = {
  pending: { tone: 'warning', icon: Clock3 },
  confirmed: { tone: 'success', icon: CircleCheck },
  declined: { tone: 'closed', icon: CircleX },
};

/** Les pastilles « Tous », « En attente »… sous la recherche (ordinateur et téléphone). */
export const GUEST_STATUS_FILTERS = (['all', ...EVENT_GUEST_STATUS_ORDER] as const).map((id) => ({
  id,
  label: EVENT_GUEST_FILTER_LABELS[id],
}));

/** Les tris proposés, dans l'ordre du menu. */
export const GUEST_SORTS = GUEST_SORT_ORDER.map((id) => ({
  id,
  label: EVENT_GUEST_SORT_LABELS[id],
}));

/** Le nombre d'invités par page du tableau. */
const GUESTS_PAGE_SIZE = 25;

/** Le nombre de pages (au moins 1) et les invités d'une page (numérotée à partir de 1). */
export function pageCount(total: number, size = GUESTS_PAGE_SIZE) {
  return Math.max(1, Math.ceil(total / size));
}
export function guestsPage<T>(list: readonly T[], page: number, size = GUESTS_PAGE_SIZE): T[] {
  return list.slice((page - 1) * size, page * size);
}

/** « +1 · 2 enfants » : les accompagnants et les enfants d'un invité (vide s'il vient seul). */
export function guestPartyLabel(guest: Pick<EventGuest, 'companions' | 'children'>): string {
  const parts: string[] = [];
  if (guest.companions > 0) parts.push(`+${guest.companions}`);
  if (guest.children > 0) parts.push(`${guest.children} enfant${guest.children > 1 ? 's' : ''}`);
  return parts.join(' · ');
}

/** L'état de la case « toute la page » : aucun, une partie ou tous les invités de la page cochés. */
export function pageSelectionState(
  pageIds: readonly string[],
  selected: ReadonlySet<string>,
): 'none' | 'some' | 'all' {
  const count = pageIds.filter((id) => selected.has(id)).length;
  if (count === 0) return 'none';
  return count === pageIds.length ? 'all' : 'some';
}

/** « A », « A et B », « A, B et C », « A, B, C et 2 autres » (au plus `max` noms écrits). */
export function namesList(names: readonly string[], max = 3): string {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length <= max) return `${names.slice(0, -1).join(', ')} et ${names.at(-1)}`;
  const rest = names.length - max;
  return `${names.slice(0, max).join(', ')} et ${rest} autre${rest > 1 ? 's' : ''}`;
}
