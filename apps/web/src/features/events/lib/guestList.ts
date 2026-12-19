import {
  EVENT_GUEST_STATUS_ORDER,
  normalizeGuestName,
  type EventGuest,
  type EventGuestStatus,
} from '@afro/common';
import { CircleCheck, CircleX, Clock3, type LucideIcon } from 'lucide-react';
import type { StatusTone } from './eventDisplay';

/*
 * L'onglet « Invités » : recherche, filtres, tri et pages de la liste. Des fonctions pures, testées à part ;
 * tout se fait dans le navigateur (5 000 invités au plus par événement, déjà chargés).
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

/** Les filtres de la liste : le texte cherché, la réponse (« all » : toutes) et le groupe (« » : tous). */
export interface GuestFilters {
  query: string;
  status: EventGuestStatus | 'all';
  group: string;
}

export const NO_GUEST_FILTERS: GuestFilters = { query: '', status: 'all', group: '' };

export const hasGuestFilters = (filters: GuestFilters) =>
  filters.query.trim() !== '' || filters.status !== 'all' || filters.group !== '';

/** Les pastilles « Tous », « En attente »… sous la recherche (ordinateur et téléphone). */
export const GUEST_STATUS_FILTERS = [
  { id: 'all', label: 'Tous' },
  ...EVENT_GUEST_STATUS_ORDER.map((id) => ({
    id,
    label: { pending: 'En attente', confirmed: 'Confirmés', declined: 'Déclinés' }[id],
  })),
] as const;

/** Les tris proposés, dans l'ordre du menu. */
export const GUEST_SORTS = [
  { id: 'name', label: 'Nom (A → Z)' },
  { id: 'recent', label: 'Ajoutés récemment' },
  { id: 'status', label: 'Réponse' },
] as const;
export type GuestSort = (typeof GUEST_SORTS)[number]['id'];

/** Le nombre d'invités par page du tableau. */
const GUESTS_PAGE_SIZE = 25;

/** Ce que la recherche compare : nom et prénom (sans accents), e-mail, chiffres du téléphone. */
function searchText(guest: EventGuest) {
  return [
    normalizeGuestName(`${guest.firstName} ${guest.lastName}`),
    normalizeGuestName(`${guest.lastName} ${guest.firstName}`),
    guest.email?.toLowerCase() ?? '',
    guest.phone?.replace(/\D/g, '') ?? '',
  ].join(' ');
}

export function filterGuests(guests: readonly EventGuest[], filters: GuestFilters): EventGuest[] {
  const query = normalizeGuestName(filters.query);
  const digits = filters.query.replace(/\D/g, '');
  return guests.filter((guest) => {
    if (filters.status !== 'all' && guest.status !== filters.status) return false;
    if (filters.group !== '' && guest.group !== filters.group) return false;
    if (query === '') return true;
    const text = searchText(guest);
    // Un numéro se cherche par ses chiffres, quelle que soit la façon de l'écrire (« 06 12 », « 0612 »).
    return text.includes(query) || (digits.length >= 2 && text.includes(digits));
  });
}

const byName = (a: EventGuest, b: EventGuest) =>
  a.lastName.localeCompare(b.lastName, 'fr', { sensitivity: 'base' }) ||
  a.firstName.localeCompare(b.firstName, 'fr', { sensitivity: 'base' });

export function sortGuests(guests: readonly EventGuest[], sort: GuestSort): EventGuest[] {
  const list = [...guests];
  switch (sort) {
    case 'name':
      return list.sort(byName);
    case 'recent':
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || byName(a, b));
    case 'status':
      return list.sort(
        (a, b) =>
          EVENT_GUEST_STATUS_ORDER.indexOf(a.status) - EVENT_GUEST_STATUS_ORDER.indexOf(b.status) ||
          byName(a, b),
      );
  }
}

/** Les groupes utilisés dans la liste, par ordre alphabétique (filtre et suggestions du formulaire). */
export function guestGroups(guests: readonly EventGuest[]): string[] {
  const groups = new Set(guests.flatMap((g) => (g.group ? [g.group] : [])));
  return [...groups].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
}

/** Le nombre de pages (au moins 1) et les invités d'une page (numérotée à partir de 1). */
export function pageCount(total: number, size = GUESTS_PAGE_SIZE) {
  return Math.max(1, Math.ceil(total / size));
}
export function guestsPage<T>(list: readonly T[], page: number, size = GUESTS_PAGE_SIZE): T[] {
  return list.slice((page - 1) * size, page * size);
}

/** « AD » pour Aminata Diop. */
export const guestInitials = (guest: Pick<EventGuest, 'firstName' | 'lastName'>) =>
  `${guest.firstName.charAt(0)}${guest.lastName.charAt(0)}`.toUpperCase();

/** « +1 · 2 enfants » : les accompagnants et les enfants d'un invité (vide s'il vient seul). */
export function guestPartyLabel(guest: Pick<EventGuest, 'companions' | 'children'>): string {
  const parts: string[] = [];
  if (guest.companions > 0) parts.push(`+${guest.companions}`);
  if (guest.children > 0) parts.push(`${guest.children} enfant${guest.children > 1 ? 's' : ''}`);
  return parts.join(' · ');
}

const addedFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Paris',
});
/** « 12 déc. » : le jour d'ajout d'un invité, à l'heure de Paris. */
export const formatGuestDay = (iso: string) => addedFormatter.format(new Date(iso));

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
