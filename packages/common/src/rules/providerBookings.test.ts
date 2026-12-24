import { describe, expect, it } from 'vitest';
import {
  daysUntilLabel,
  groupProviderBookings,
  providerBookingTab,
  sortBookingsForTab,
} from './providerBookings';

const today = '2026-12-15';

describe('réservations du prestataire', () => {
  it('range une réservation : à venir, passée ou annulée', () => {
    expect(providerBookingTab({ status: 'confirmed', eventDate: today }, today)).toBe('upcoming');
    expect(providerBookingTab({ status: 'deposit_paid', eventDate: '2027-01-09' }, today)).toBe(
      'upcoming',
    );
    expect(providerBookingTab({ status: 'completed', eventDate: '2026-12-01' }, today)).toBe(
      'past',
    );
    expect(providerBookingTab({ status: 'cancelled', eventDate: '2027-01-09' }, today)).toBe(
      'cancelled',
    );
  });

  it('range la liste par onglet', () => {
    const item = (eventDate: string, status: 'confirmed' | 'cancelled' = 'confirmed') => ({
      booking: { status, eventDate },
    });
    const [soon, old, cancelled] = [
      item(today),
      item('2026-12-01'),
      item('2027-01-09', 'cancelled'),
    ];
    expect(groupProviderBookings([soon, old, cancelled], today)).toEqual({
      upcoming: [soon],
      past: [old],
      cancelled: [cancelled],
    });
  });

  it('écrit le temps qui reste avant l’événement', () => {
    expect(daysUntilLabel(today, today)).toBe('Aujourd’hui');
    expect(daysUntilLabel('2026-12-16', today)).toBe('Demain');
    expect(daysUntilLabel('2026-12-19', today)).toBe('Dans 4 jours');
    expect(daysUntilLabel('2026-12-14', today)).toBe('Hier');
    expect(daysUntilLabel('2026-12-12', today)).toBe('Il y a 3 jours');
  });

  it('trie : la plus proche d’abord à venir, la plus récente d’abord sinon', () => {
    const items = ['2027-02-01', '2027-01-01', '2027-03-01'].map((eventDate) => ({
      booking: { eventDate },
    }));
    const dates = (tab: Parameters<typeof sortBookingsForTab>[1]) =>
      sortBookingsForTab(items, tab).map((i) => i.booking.eventDate);
    expect(dates('upcoming')).toEqual(['2027-01-01', '2027-02-01', '2027-03-01']);
    expect(dates('past')).toEqual(['2027-03-01', '2027-02-01', '2027-01-01']);
  });
});
