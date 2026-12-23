import type { EventGuest, EventGuestStatus } from '../types';
import { EVENT_GUEST_STATUS_ORDER, normalizeGuestName } from './eventGuest';

/*
 * La liste des invités d'un événement : recherche, filtres et tri, les mêmes sur le site et dans l'app.
 * Des fonctions pures : tout se fait sur l'appareil (5 000 invités au plus par événement, déjà chargés).
 */

/** Toutes les réponses, ou une seule. */
export type GuestStatusFilter = EventGuestStatus | 'all';

/** Les filtres de la liste : le texte cherché, la réponse (« all » : toutes) et le groupe (« » : tous). */
export interface GuestFilters {
  query: string;
  status: GuestStatusFilter;
  group: string;
}

export const NO_GUEST_FILTERS: GuestFilters = { query: '', status: 'all', group: '' };

export const hasGuestFilters = (filters: GuestFilters) =>
  filters.query.trim() !== '' || filters.status !== 'all' || filters.group !== '';

/** Les tris proposés, dans l'ordre du menu. */
export const GUEST_SORT_ORDER = ['name', 'recent', 'status'] as const;
export type GuestSort = (typeof GUEST_SORT_ORDER)[number];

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

// Un seul comparateur pour toute la liste : en créer un par comparaison est lent sur téléphone (Hermes).
const collator = new Intl.Collator('fr', { sensitivity: 'base' });
const byName = (a: EventGuest, b: EventGuest) =>
  collator.compare(a.lastName, b.lastName) || collator.compare(a.firstName, b.firstName);

const compareIso = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function sortGuests(guests: readonly EventGuest[], sort: GuestSort): EventGuest[] {
  const list = [...guests];
  switch (sort) {
    case 'name':
      return list.sort(byName);
    case 'recent':
      return list.sort((a, b) => compareIso(b.createdAt, a.createdAt) || byName(a, b));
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
  return [...groups].sort(collator.compare);
}

/** « AD » pour Aminata Diop. */
export const guestInitials = (guest: Pick<EventGuest, 'firstName' | 'lastName'>) =>
  `${guest.firstName.charAt(0)}${guest.lastName.charAt(0)}`.toUpperCase();
