import { describe, expect, it } from 'vitest';
import type { BookingSummary, Review } from '../types';
import { canReviewBooking, computeProviderRating, groupClientReviews } from './review';

const booking = { id: 'book-1', clientId: 'user-aissatou', status: 'completed' as const };

describe('règle n° 6 : canReviewBooking', () => {
  it('autorise le client d’une réservation terminée', () => {
    expect(canReviewBooking({ booking, userId: 'user-aissatou', existingReviews: [] })).toEqual({
      allowed: true,
    });
  });

  it('refuse quelqu’un d’autre que le client (même le prestataire)', () => {
    expect(
      canReviewBooking({ booking, userId: 'user-mamadou', existingReviews: [] }),
    ).toMatchObject({ allowed: false, reason: 'not_your_booking' });
  });

  it.each(['confirmed', 'deposit_paid', 'fully_paid', 'cancelled', 'disputed'] as const)(
    'refuse une réservation « %s »',
    (status) => {
      expect(
        canReviewBooking({
          booking: { ...booking, status },
          userId: 'user-aissatou',
          existingReviews: [],
        }),
      ).toMatchObject({ allowed: false, reason: 'booking_not_completed' });
    },
  );

  it('refuse un deuxième avis sur la même réservation', () => {
    expect(
      canReviewBooking({
        booking,
        userId: 'user-aissatou',
        existingReviews: [{ bookingId: 'book-1' }],
      }),
    ).toMatchObject({ allowed: false, reason: 'already_reviewed' });
  });

  it('ignore les avis laissés sur d’autres réservations', () => {
    expect(
      canReviewBooking({
        booking,
        userId: 'user-aissatou',
        existingReviews: [{ bookingId: 'book-2' }],
      }).allowed,
    ).toBe(true);
  });
});

describe('règle n° 8 : computeProviderRating', () => {
  it('calcule la moyenne et le nombre d’avis', () => {
    expect(
      computeProviderRating([
        { rating: 5, status: 'published' },
        { rating: 4, status: 'published' },
      ]),
    ).toEqual({ ratingAverage: 4.5, ratingCount: 2 });
  });

  it('arrondit à une décimale', () => {
    expect(
      computeProviderRating([
        { rating: 5, status: 'published' },
        { rating: 5, status: 'published' },
        { rating: 4, status: 'published' },
      ]).ratingAverage,
    ).toBe(4.7); // 4,666…
  });

  it('ne compte pas les avis masqués par la modération', () => {
    expect(
      computeProviderRating([
        { rating: 5, status: 'published' },
        { rating: 1, status: 'hidden' },
      ]),
    ).toEqual({ ratingAverage: 5, ratingCount: 1 });
  });

  it('vaut 0 sans avis publié', () => {
    expect(computeProviderRating([])).toEqual({ ratingAverage: 0, ratingCount: 0 });
    expect(computeProviderRating([{ rating: 3, status: 'hidden' }])).toEqual({
      ratingAverage: 0,
      ratingCount: 0,
    });
  });
});

describe('page « Mes avis » : groupClientReviews', () => {
  const summary = (id: string, status: string, eventDate: string, reviewedAt?: string) =>
    ({
      booking: { id, clientId: 'user-aissatou', status, eventDate },
      ...(reviewedAt && { review: { bookingId: id, createdAt: reviewedAt } as Review }),
    }) as BookingSummary;
  const ids = (list: BookingSummary[]) => list.map((s) => s.booking.id);

  it('sépare les avis à laisser (terminées, sans avis) des avis écrits, du plus récent au plus ancien', () => {
    const { toReview, reviewed } = groupClientReviews(
      [
        summary('old', 'completed', '2026-05-01'),
        summary('recent', 'completed', '2026-09-01'),
        summary('upcoming', 'confirmed', '2027-02-01'),
        summary('cancelled', 'cancelled', '2026-08-01'),
        summary('reviewed-first', 'completed', '2026-07-01', '2026-07-03T10:00:00.000Z'),
        summary('reviewed-last', 'completed', '2026-06-01', '2026-10-03T10:00:00.000Z'),
      ],
      'user-aissatou',
    );
    expect(ids(toReview)).toEqual(['recent', 'old']);
    expect(ids(reviewed)).toEqual(['reviewed-last', 'reviewed-first']);
  });

  it('ne propose rien pour les réservations de quelqu’un d’autre, ni sans réservation', () => {
    const others = [summary('a', 'completed', '2026-05-01')];
    expect(groupClientReviews(others, 'user-mamadou').toReview).toEqual([]);
    expect(groupClientReviews([], 'user-aissatou')).toEqual({ toReview: [], reviewed: [] });
  });
});
