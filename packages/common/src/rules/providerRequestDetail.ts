import type { Booking, Quote, QuoteRequest, Unavailability } from '../types';
import { EVENT_TYPE_LABELS } from '../utils/labels';

/*
 * Le détail d'une demande côté prestataire (refonte du site, sprint 3, 15/12/2026, écran 3 de la maquette) :
 * le titre, « Ce jour-là » (est-il libre ?) et le suivi de la demande. Calculé côté client.
 */

/** « Mariage d’Aïssatou », « Anniversaire de Kévin » : élision devant une voyelle ou un h. */
export function requestTitle(
  request: Pick<QuoteRequest, 'eventType'>,
  client: { firstName: string },
): string {
  const type = EVENT_TYPE_LABELS[request.eventType];
  const elide = /^[aeiouyhàâäéèêëîïôöùûü]/i.test(client.firstName);
  return `${type} ${elide ? 'd’' : 'de '}${client.firstName}`;
}

/** « Ce jour-là » : le prestataire est-il libre à la date de l'événement ? */
export type DayAvailability =
  | { kind: 'free'; label: string }
  | { kind: 'partly'; label: string }
  | { kind: 'full'; label: string }
  | { kind: 'blocked'; label: string };

/**
 * Lit les jours indisponibles de l'agenda à cette date : un jour bloqué à la main (`manual`), ou les réservations
 * (`booking`, une par réservation, règle n° 5) comparées au maximum par jour. La réservation de cette demande, si
 * elle existe, ne compte pas : elle n'empêche pas d'y répondre.
 */
export function dayAvailability(
  unavailabilities: ReadonlyArray<Pick<Unavailability, 'date' | 'reason' | 'bookingId'>>,
  date: string,
  maxBookingsPerDay: number,
  ownBookingId?: string,
): DayAvailability {
  const sameDay = unavailabilities.filter((u) => u.date === date);
  if (sameDay.some((u) => u.reason === 'manual'))
    return { kind: 'blocked', label: 'Jour bloqué dans ton agenda' };
  const booked = sameDay.filter(
    (u) => u.reason === 'booking' && u.bookingId !== ownBookingId,
  ).length;
  if (booked >= maxBookingsPerDay) return { kind: 'full', label: 'Tu es complet' };
  if (booked > 0)
    return {
      kind: 'partly',
      label: `Déjà ${booked} réservation${booked > 1 ? 's' : ''}`,
    };
  return { kind: 'free', label: 'Tu es libre' };
}

/** Une étape du suivi : faite, en cours, à venir, ou arrêtée (refus, expiration, annulation). */
export interface RequestStep {
  label: string;
  /** La date (ISO) d'une étape faite ou arrêtée, quand on la connaît. */
  at?: string;
  state: 'done' | 'current' | 'todo' | 'stopped';
}

/**
 * Le suivi d'une demande, du point de vue du prestataire : demande reçue → devis → réponse du client →
 * réservation. Une étape arrêtée (refus, expiration, annulation) termine la liste.
 */
export function requestSteps(
  request: Pick<QuoteRequest, 'status' | 'createdAt' | 'updatedAt'>,
  quotes: ReadonlyArray<Pick<Quote, 'createdAt'>>,
  booking?: Pick<Booking, 'status' | 'createdAt' | 'cancelledAt' | 'updatedAt'>,
): RequestStep[] {
  const steps: RequestStep[] = [{ label: 'Demande reçue', at: request.createdAt, state: 'done' }];
  const lastQuote = quotes.at(-1);

  // 2. Le devis.
  if (lastQuote) {
    steps.push({
      label: quotes.length > 1 ? `Devis envoyé (version ${quotes.length})` : 'Devis envoyé',
      at: lastQuote.createdAt,
      state: 'done',
    });
  } else if (request.status === 'pending') {
    steps.push({ label: 'Devis à envoyer', state: 'current' });
  } else {
    const stop: Partial<Record<QuoteRequest['status'], string>> = {
      declined: 'Demande refusée',
      expired: 'Demande expirée',
      cancelled: 'Demande annulée par le client',
    };
    steps.push({
      label: stop[request.status] ?? 'Demande close',
      at: request.updatedAt,
      state: 'stopped',
    });
    return steps;
  }

  // 3. La réponse du client.
  if (request.status === 'accepted') {
    steps.push({ label: 'Devis accepté', at: booking?.createdAt, state: 'done' });
  } else if (request.status === 'quoted') {
    steps.push({ label: 'Réponse du client', state: 'current' });
  } else if (request.status === 'pending') {
    steps.push({ label: 'Réponse du client', state: 'todo' });
  } else {
    const stop: Partial<Record<QuoteRequest['status'], string>> = {
      declined: 'Devis refusé par le client',
      expired: 'Demande expirée',
      cancelled: 'Demande annulée par le client',
    };
    steps.push({
      label: stop[request.status] ?? 'Demande close',
      at: request.updatedAt,
      state: 'stopped',
    });
    return steps;
  }

  // 4. La réservation.
  if (booking?.status === 'cancelled') {
    steps.push({
      label: 'Réservation annulée',
      at: booking.cancelledAt ?? booking.updatedAt,
      state: 'stopped',
    });
  } else if (booking) {
    steps.push({ label: 'Réservation confirmée', at: booking.createdAt, state: 'done' });
  } else {
    steps.push({ label: 'Réservation confirmée', state: 'todo' });
  }
  return steps;
}
