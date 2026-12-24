import type { Booking, Quote, QuoteRequest, Unavailability } from '../types';
import { DAY_AVAILABILITY_LABELS, EVENT_TYPE_LABELS, REQUEST_STEP_LABELS } from '../utils/labels';

/*
 * Le détail d'une demande côté prestataire (refonte du site, sprint 3, 15/12/2026, écran 3 de la maquette) :
 * le titre, « Ce jour-là » (est-il libre ?), le délai pour répondre et le suivi de la demande. Calculé côté client.
 * Les `label` sont en français (le site) ; l'app, qui existe en anglais, traduit d'après `kind` et `id`.
 */

/** « Mariage d’Aïssatou » : un prénom qui commence par une voyelle ou un h (en français). */
export function needsElision(firstName: string): boolean {
  return /^[aeiouyhàâäéèêëîïôöùûü]/i.test(firstName);
}

/** « Mariage d’Aïssatou », « Anniversaire de Kévin » : élision devant une voyelle ou un h. */
export function requestTitle(
  request: Pick<QuoteRequest, 'eventType'>,
  client: { firstName: string },
): string {
  const type = EVENT_TYPE_LABELS[request.eventType];
  return `${type} ${needsElision(client.firstName) ? 'd’' : 'de '}${client.firstName}`;
}

/** « Ce jour-là » : le prestataire est-il libre à la date de l'événement ? */
export type DayAvailability =
  | { kind: 'free'; label: string }
  /** `count` : le nombre de réservations déjà prises ce jour-là. */
  | { kind: 'partly'; label: string; count: number }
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
    return { kind: 'blocked', label: DAY_AVAILABILITY_LABELS.blocked };
  const booked = sameDay.filter(
    (u) => u.reason === 'booking' && u.bookingId !== ownBookingId,
  ).length;
  if (booked >= maxBookingsPerDay) return { kind: 'full', label: DAY_AVAILABILITY_LABELS.full };
  if (booked > 0)
    return {
      kind: 'partly',
      label: `Déjà ${booked} réservation${booked > 1 ? 's' : ''}`,
      count: booked,
    };
  return { kind: 'free', label: DAY_AVAILABILITY_LABELS.free };
}

const DAY_MS = 86_400_000;

/** Les jours qui restent pour répondre à une demande en attente (1 : le dernier jour) ; `null` sinon. */
export function daysToReply(
  request: Pick<QuoteRequest, 'status' | 'expiresAt'>,
  now: Date,
): number | null {
  if (request.status !== 'pending') return null;
  const days = Math.ceil((new Date(request.expiresAt).getTime() - now.getTime()) / DAY_MS);
  return days > 0 ? days : null;
}

/** Les étapes possibles du suivi (`REQUEST_STEP_LABELS`). */
export type RequestStepId =
  | 'received'
  | 'quoteToSend'
  | 'quoteSent'
  | 'clientReply'
  | 'quoteAccepted'
  | 'quoteDeclined'
  | 'declined'
  | 'expired'
  | 'cancelled'
  | 'closed'
  | 'booked'
  | 'bookingCancelled';

/** Une étape du suivi : faite, en cours, à venir, ou arrêtée (refus, expiration, annulation). */
export interface RequestStep {
  id: RequestStepId;
  label: string;
  /** Le numéro du dernier devis, s'il y en a eu plusieurs (`quoteSent`). */
  version?: number;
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
  const step = (id: RequestStepId, state: RequestStep['state'], at?: string): RequestStep => ({
    id,
    label: REQUEST_STEP_LABELS[id],
    at,
    state,
  });
  const steps = [step('received', 'done', request.createdAt)];
  const lastQuote = quotes.at(-1);

  // 2. Le devis.
  if (lastQuote) {
    const sent = step('quoteSent', 'done', lastQuote.createdAt);
    const version = quotes.length;
    steps.push(
      version > 1 ? { ...sent, label: `${sent.label} (version ${version})`, version } : sent,
    );
  } else if (request.status === 'pending') {
    steps.push(step('quoteToSend', 'current'));
  } else {
    steps.push(step(stoppedStep(request.status, 'declined'), 'stopped', request.updatedAt));
    return steps;
  }

  // 3. La réponse du client.
  if (request.status === 'accepted') {
    steps.push(step('quoteAccepted', 'done', booking?.createdAt));
  } else if (request.status === 'quoted') {
    steps.push(step('clientReply', 'current'));
  } else if (request.status === 'pending') {
    steps.push(step('clientReply', 'todo'));
  } else {
    steps.push(step(stoppedStep(request.status, 'quoteDeclined'), 'stopped', request.updatedAt));
    return steps;
  }

  // 4. La réservation.
  if (booking?.status === 'cancelled') {
    steps.push(step('bookingCancelled', 'stopped', booking.cancelledAt ?? booking.updatedAt));
  } else if (booking) {
    steps.push(step('booked', 'done', booking.createdAt));
  } else {
    steps.push(step('booked', 'todo'));
  }
  return steps;
}

/** L'étape qui arrête la demande ; `declined` : qui a refusé (le prestataire la demande, ou le client le devis). */
function stoppedStep(
  status: QuoteRequest['status'],
  declined: 'declined' | 'quoteDeclined',
): RequestStepId {
  if (status === 'declined') return declined;
  return status === 'expired' || status === 'cancelled' ? status : 'closed';
}
