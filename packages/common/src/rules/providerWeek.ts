import type { Booking } from '../types';
import { addDays, daysBetween } from '../utils/dates';

/*
 * « Prochaines dates » du tableau de bord prestataire, communes au site et à l'app : 7 jours à la fois à partir
 * d'aujourd'hui, et la réservation à montrer dessous.
 */

/** On peut avancer de 7 semaines : au-delà, il y a l'agenda. */
export const LAST_PROVIDER_WEEK = 7;

type WithBooking = { booking: Pick<Booking, 'status' | 'eventDate'> };

/** Les 7 jours de la semaine n° `week` (0 = à partir d'aujourd'hui), en jours ISO. */
export function providerWeekDays(today: string, week: number): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(today, week * 7 + i));
}

export interface ProviderWeekDay {
  date: string;
  /** Réservé passe avant bloqué : une réservation bloque aussi sa date. */
  state: 'free' | 'booked' | 'blocked';
}

/**
 * L'état de chacun des 7 jours, et la réservation à montrer : la prochaine confirmée pour la première semaine
 * (même si elle est plus loin que 7 jours), sinon la première de la semaine affichée.
 */
export function providerWeek<T extends WithBooking>({
  today,
  week,
  bookings,
  blockedDates,
}: {
  today: string;
  week: number;
  bookings: readonly T[];
  blockedDates: readonly string[];
}): { days: ProviderWeekDay[]; next: T | undefined } {
  const dates = providerWeekDays(today, week);
  const active = bookings
    .filter((s) => s.booking.status !== 'cancelled')
    .sort((a, b) => a.booking.eventDate.localeCompare(b.booking.eventDate));
  const booked = new Set(active.map((s) => s.booking.eventDate));
  const blocked = new Set(blockedDates);
  return {
    days: dates.map((date) => ({
      date,
      state: booked.has(date) ? 'booked' : blocked.has(date) ? 'blocked' : 'free',
    })),
    next:
      week === 0
        ? nextConfirmed(active, today)
        : active.find((s) => dates.includes(s.booking.eventDate)),
  };
}

/** Dans combien de jours est la prochaine réservation confirmée (0 = aujourd'hui) ; null s'il n'y en a pas. */
export function daysToNextBooking(bookings: readonly WithBooking[], today: string): number | null {
  const next = nextConfirmed(bookings, today);
  return next ? daysBetween(today, next.booking.eventDate) : null;
}

function nextConfirmed<T extends WithBooking>(bookings: readonly T[], today: string) {
  return bookings
    .filter((s) => s.booking.status === 'confirmed' && s.booking.eventDate >= today)
    .sort((a, b) => a.booking.eventDate.localeCompare(b.booking.eventDate))[0];
}
