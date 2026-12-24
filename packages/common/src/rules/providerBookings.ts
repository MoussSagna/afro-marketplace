import type { Booking } from '../types';
import { daysBetween } from '../utils/dates';

/*
 * La page « Réservations » du prestataire (refonte du site, sprint 4, 15/12/2026, écran 5 de la maquette) :
 * les devis acceptés, rangés en 3 onglets. Calculé côté client.
 */

export type ProviderBookingTab = 'upcoming' | 'past' | 'cancelled';

export const PROVIDER_BOOKING_TABS: readonly ProviderBookingTab[] = [
  'upcoming',
  'past',
  'cancelled',
];

/** À venir (aujourd'hui compris), passée, ou annulée. `today` au format `AAAA-MM-JJ`. */
export function providerBookingTab(
  booking: Pick<Booking, 'status' | 'eventDate'>,
  today: string,
): ProviderBookingTab {
  if (booking.status === 'cancelled') return 'cancelled';
  return booking.eventDate >= today ? 'upcoming' : 'past';
}

/** Les réservations rangées par onglet. */
export function groupProviderBookings<T extends { booking: Pick<Booking, 'status' | 'eventDate'> }>(
  items: readonly T[],
  today: string,
): Record<ProviderBookingTab, T[]> {
  const groups: Record<ProviderBookingTab, T[]> = { upcoming: [], past: [], cancelled: [] };
  for (const item of items) groups[providerBookingTab(item.booking, today)].push(item);
  return groups;
}

/** Le nom court du statut d'une réservation, pour une pastille. */
export const BOOKING_STATUS_SHORT_LABELS: Record<Booking['status'], string> = {
  confirmed: 'Confirmée',
  deposit_paid: 'Acompte payé',
  fully_paid: 'Payée',
  completed: 'Terminée',
  cancelled: 'Annulée',
  disputed: 'Litige en cours',
};

/** « Aujourd’hui », « Demain », « Dans 4 jours », « Il y a 3 jours ». */
export function daysUntilLabel(eventDate: string, today: string): string {
  const days = daysBetween(today, eventDate);
  if (days === 0) return 'Aujourd’hui';
  if (days === 1) return 'Demain';
  if (days === -1) return 'Hier';
  if (days > 1) return `Dans ${days} jours`;
  return `Il y a ${-days} jours`;
}

/** Les réservations d'un onglet, dans l'ordre utile : la plus proche d'abord à venir, la plus récente d'abord sinon. */
export function sortBookingsForTab<T extends { booking: Pick<Booking, 'eventDate'> }>(
  items: readonly T[],
  tab: ProviderBookingTab,
): T[] {
  const copy = [...items];
  copy.sort((a, b) =>
    tab === 'upcoming'
      ? a.booking.eventDate.localeCompare(b.booking.eventDate)
      : b.booking.eventDate.localeCompare(a.booking.eventDate),
  );
  return copy;
}
