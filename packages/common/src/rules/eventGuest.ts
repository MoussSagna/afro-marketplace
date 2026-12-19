import type { EventGuest, EventGuestStatus, EventGuestSummary } from '../types';

/*
 * Invités d'un événement : règles pures (pas de réseau, pas d'horloge), utilisées par le faux
 * serveur, par l'implémentation Supabase et par les écrans. La base applique les mêmes règles
 * (index uniques sur l'e-mail et le téléphone normalisés, voir la migration des invités).
 */

/** Le nombre de personnes qu'un invité représente : lui-même, ses accompagnants, ses enfants. */
export function guestPartySize(guest: Pick<EventGuest, 'companions' | 'children'>): number {
  return 1 + guest.companions + guest.children;
}

/**
 * Les chiffres de l'onglet « Invités ». Les personnes ATTENDUES sont celles des invités confirmés ;
 * les « en attente » sont comptés à part (« +N si les en attente viennent ») et les déclinés ne
 * comptent pas. Le nombre d'invités prévus de l'événement (`guestCount`) n'entre pas dans ce calcul.
 */
export function summarizeEventGuests(
  guests: readonly Pick<EventGuest, 'status' | 'companions' | 'children'>[],
): EventGuestSummary {
  const zero = () => ({ total: 0, pending: 0, confirmed: 0, declined: 0 });
  const summary: EventGuestSummary = {
    guests: zero(),
    people: zero(),
    expected: 0,
    expectedChildren: 0,
  };
  for (const guest of guests) {
    const size = guestPartySize(guest);
    summary.guests.total += 1;
    summary.guests[guest.status] += 1;
    summary.people.total += size;
    summary.people[guest.status] += size;
    if (guest.status === 'confirmed') summary.expectedChildren += guest.children;
  }
  summary.expected = summary.people.confirmed;
  return summary;
}

/** Une adresse e-mail comparable : sans espaces, en minuscules. */
export function normalizeGuestEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Un numéro comparable : seulement les chiffres, et l'indicatif français remplacé par le 0
 * (« +33 6 12 34 56 78 », « 0033612345678 » et « 06.12.34.56.78 » sont le même numéro).
 */
export function normalizeGuestPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0033')) return `0${digits.slice(4)}`;
  if (phone.trim().startsWith('+33')) return `0${digits.slice(2)}`;
  return digits;
}

/** Un nom comparable : sans accents, sans majuscules, espaces et tirets réduits. */
export function normalizeGuestName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\s-]+/g, ' ')
    .trim();
}

/** « Aminata Diop ». */
export function guestFullName(guest: Pick<EventGuest, 'firstName' | 'lastName'>): string {
  return `${guest.firstName} ${guest.lastName}`;
}

/**
 * Les doublons d'un invité qu'on ajoute ou qu'on modifie, parmi les invités du même événement :
 * - `email` et `phone` : un autre invité a déjà cette adresse ou ce numéro. C'est BLOQUANT
 *   (le serveur refuse, code `guest_email_taken` ou `guest_phone_taken`) ;
 * - `sameName` : un autre invité porte le même prénom et le même nom. Ce n'est qu'un AVERTISSEMENT
 *   (deux personnes peuvent s'appeler pareil) : l'écran propose « Ajouter quand même ».
 * `exceptId` : l'invité qu'on modifie (il ne se compte pas comme son propre doublon).
 */
export function findGuestDuplicates(
  guests: readonly EventGuest[],
  candidate: { firstName: string; lastName: string; email?: string; phone?: string },
  exceptId?: string,
): { email?: EventGuest; phone?: EventGuest; sameName?: EventGuest } {
  const others = guests.filter((g) => g.id !== exceptId);
  const email = candidate.email && normalizeGuestEmail(candidate.email);
  const phone = candidate.phone && normalizeGuestPhone(candidate.phone);
  const name = normalizeGuestName(guestFullName(candidate));
  return {
    email: email
      ? others.find((g) => g.email && normalizeGuestEmail(g.email) === email)
      : undefined,
    phone: phone
      ? others.find((g) => g.phone && normalizeGuestPhone(g.phone) === phone)
      : undefined,
    sameName: others.find((g) => normalizeGuestName(guestFullName(g)) === name),
  };
}

/** L'ordre des réponses dans les listes et les tris : en attente, confirmé, décliné. */
export const EVENT_GUEST_STATUS_ORDER: readonly EventGuestStatus[] = [
  'pending',
  'confirmed',
  'declined',
];
