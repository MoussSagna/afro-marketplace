import type { Booking, EventType, QuoteRequest } from '../types';

/*
 * L'agenda du prestataire (refonte du site, sprint 6, 16/12/2026, écran 4 de la maquette) : sur le même mois, les
 * réservations, les demandes et devis en attente (pour ne pas promettre deux fois la même date) et les jours
 * bloqués. Calculé côté client, à partir des listes que l'API renvoie déjà.
 */

/** Ce qui occupe un jour : une réservation, ou une demande pas encore acceptée (à traiter ou devis envoyé). */
export interface ProviderAgendaEntry {
  kind: 'booking' | 'pending';
  /** La demande à ouvrir au clic. */
  quoteRequestId: string;
  eventType: EventType;
  clientFirstName: string;
  /** Pour une demande en attente : `pending` (à traiter) ou `quoted` (devis envoyé). */
  requestStatus: QuoteRequest['status'];
}

export interface ProviderAgendaDay {
  bookings: ProviderAgendaEntry[];
  pending: ProviderAgendaEntry[];
}

/** Une réservation annulée libère la date ; toutes les autres l'occupent. */
const occupiesDate = (status: Booking['status']) => status !== 'cancelled';

/**
 * Range réservations et demandes en attente par jour (`AAAA-MM-JJ`). Une demande déjà réservée n'apparaît qu'une
 * fois, comme réservation.
 */
export function providerAgendaByDay(
  bookings: readonly {
    booking: Pick<Booking, 'status' | 'eventDate' | 'quoteRequestId'>;
    client: { firstName: string };
  }[],
  requests: readonly {
    request: Pick<QuoteRequest, 'id' | 'status' | 'eventDate' | 'eventType'>;
    client: { firstName: string };
  }[],
): Map<string, ProviderAgendaDay> {
  const days = new Map<string, ProviderAgendaDay>();
  const dayOf = (date: string) => {
    let day = days.get(date);
    if (!day) {
      day = { bookings: [], pending: [] };
      days.set(date, day);
    }
    return day;
  };
  const requestById = new Map(requests.map((r) => [r.request.id, r.request]));

  for (const { booking, client } of bookings) {
    if (!occupiesDate(booking.status)) continue;
    const request = requestById.get(booking.quoteRequestId);
    dayOf(booking.eventDate).bookings.push({
      kind: 'booking',
      quoteRequestId: booking.quoteRequestId,
      eventType: request?.eventType ?? 'other',
      clientFirstName: client.firstName,
      requestStatus: request?.status ?? 'accepted',
    });
  }
  for (const { request, client } of requests) {
    if (request.status !== 'pending' && request.status !== 'quoted') continue;
    dayOf(request.eventDate).pending.push({
      kind: 'pending',
      quoteRequestId: request.id,
      eventType: request.eventType,
      clientFirstName: client.firstName,
      requestStatus: request.status,
    });
  }
  return days;
}
