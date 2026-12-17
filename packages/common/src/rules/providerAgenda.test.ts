import { describe, expect, it } from 'vitest';
import { providerAgendaByDay } from './providerAgenda';

const request = (
  id: string,
  status: 'pending' | 'quoted' | 'accepted' | 'declined',
  eventDate: string,
) => ({
  request: { id, status, eventDate, eventType: 'wedding' as const },
  client: { firstName: `Client ${id}` },
});

describe('agenda du prestataire', () => {
  it('range réservations et demandes en attente par jour', () => {
    const days = providerAgendaByDay(
      [
        {
          booking: { status: 'confirmed', eventDate: '2026-12-19', quoteRequestId: 'r1' },
          client: { firstName: 'Mariam' },
        },
      ],
      [
        request('r1', 'accepted', '2026-12-19'),
        request('r2', 'quoted', '2026-12-20'),
        request('r3', 'pending', '2026-12-20'),
        request('r4', 'declined', '2026-12-21'),
      ],
    );

    expect(days.get('2026-12-19')).toEqual({
      bookings: [
        {
          kind: 'booking',
          quoteRequestId: 'r1',
          eventType: 'wedding',
          clientFirstName: 'Mariam',
          requestStatus: 'accepted',
        },
      ],
      pending: [],
    });
    expect(days.get('2026-12-20')!.pending.map((e) => [e.quoteRequestId, e.requestStatus])).toEqual(
      [
        ['r2', 'quoted'],
        ['r3', 'pending'],
      ],
    );
    // Une demande refusée ne bloque rien.
    expect(days.has('2026-12-21')).toBe(false);
  });

  it('une réservation annulée libère la date', () => {
    const days = providerAgendaByDay(
      [
        {
          booking: { status: 'cancelled', eventDate: '2026-12-19', quoteRequestId: 'r1' },
          client: { firstName: 'Mariam' },
        },
      ],
      [],
    );
    expect(days.size).toBe(0);
  });
});
