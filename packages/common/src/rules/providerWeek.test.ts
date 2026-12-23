import { describe, expect, it } from 'vitest';
import type { Booking } from '../types';
import { daysToNextBooking, providerWeek, providerWeekDays } from './providerWeek';

const today = '2026-12-28';
const booking = (eventDate: string, status: Booking['status'] = 'confirmed') => ({
  booking: { eventDate, status },
});

describe('« Prochaines dates » du prestataire', () => {
  it('donne 7 jours à partir d’aujourd’hui, puis les 7 suivants, même en changeant d’année', () => {
    expect(providerWeekDays(today, 0)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    expect(providerWeekDays(today, 1)[0]).toBe('2027-01-04');
  });

  it('dit si un jour est réservé, bloqué ou libre ; une réservation annulée ne compte pas', () => {
    const { days } = providerWeek({
      today,
      week: 0,
      bookings: [booking('2026-12-29'), booking('2026-12-30', 'cancelled')],
      blockedDates: ['2026-12-29', '2026-12-31'],
    });
    expect(days.map((d) => d.state)).toEqual([
      'free',
      'booked',
      'free',
      'blocked',
      'free',
      'free',
      'free',
    ]);
  });

  it('montre la prochaine réservation, même lointaine, puis la première de la semaine affichée', () => {
    const far = booking('2027-02-10');
    const near = booking('2027-01-06');
    const bookings = [far, booking('2026-12-20'), near, booking('2026-12-28', 'cancelled')];
    const at = (week: number) => providerWeek({ today, week, bookings, blockedDates: [] }).next;
    expect(at(0)).toBe(near);
    expect(at(1)).toBe(near);
    expect(at(2)).toBeUndefined();
    expect(providerWeek({ today, week: 0, bookings: [far], blockedDates: [] }).next).toBe(far);
  });

  it('compte les jours jusqu’à la prochaine réservation confirmée', () => {
    expect(daysToNextBooking([booking('2027-01-06'), booking('2026-12-20')], today)).toBe(9);
    expect(daysToNextBooking([booking(today)], today)).toBe(0);
    expect(daysToNextBooking([booking('2027-01-06', 'cancelled')], today)).toBeNull();
  });
});
