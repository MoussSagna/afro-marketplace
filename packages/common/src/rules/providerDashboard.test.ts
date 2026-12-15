import { describe, expect, it } from 'vitest';
import {
  acceptedThisMonth,
  expiringSoonCount,
  profileCompletion,
  providerPerformance,
  reviewsAwaitingReply,
} from './providerDashboard';

const now = new Date('2026-12-15T12:00:00Z');
const inHours = (h: number) => new Date(now.getTime() + h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString();

describe('tableau de bord prestataire : les chiffres', () => {
  it('compte les demandes à traiter qui expirent dans moins de 48 h', () => {
    expect(
      expiringSoonCount(
        [
          { status: 'pending', expiresAt: inHours(10) },
          { status: 'pending', expiresAt: inHours(47) },
          { status: 'pending', expiresAt: inHours(49) },
          { status: 'pending', expiresAt: inHours(-1) },
          { status: 'quoted', expiresAt: inHours(5) },
        ],
        now,
      ),
    ).toBe(2);
  });

  it('compte les avis publiés sans réponse', () => {
    expect(
      reviewsAwaitingReply([
        { status: 'published' },
        { status: 'published', providerReply: 'Merci !' },
        { status: 'hidden' },
      ]),
    ).toBe(1);
  });

  it('additionne les devis acceptés du mois en cours, sans les annulés', () => {
    expect(
      acceptedThisMonth(
        [
          { status: 'confirmed', totalAmount: 100_000, createdAt: '2026-12-02T10:00:00Z' },
          { status: 'completed', totalAmount: 25_000, createdAt: '2026-12-14T10:00:00Z' },
          { status: 'cancelled', totalAmount: 50_000, createdAt: '2026-12-05T10:00:00Z' },
          { status: 'confirmed', totalAmount: 70_000, createdAt: '2026-11-30T23:00:00Z' },
        ],
        now,
      ),
    ).toEqual({ count: 2, total: 125_000 });
  });

  it('activité sur 30 jours : reçues, devis, réservations, taux de réponse', () => {
    const perf = providerPerformance(
      [
        { status: 'quoted', createdAt: daysAgo(3) },
        { status: 'accepted', createdAt: daysAgo(10) },
        { status: 'declined', createdAt: daysAgo(12) },
        { status: 'expired', createdAt: daysAgo(20) },
        { status: 'pending', createdAt: daysAgo(1) },
        { status: 'cancelled', createdAt: daysAgo(2) },
        { status: 'accepted', createdAt: daysAgo(40) },
      ],
      now,
    );
    // Comptées pour le taux : devis, acceptée, refusée, expirée (pas l'annulée ni celle encore dans son délai).
    expect(perf).toEqual({ received: 6, quoted: 2, booked: 1, responseRate: 75 });
  });

  it('sans demande, pas de taux de réponse', () => {
    expect(providerPerformance([], now).responseRate).toBeNull();
  });

  it('fiche : pourcentage et conseils dans l’ordre', () => {
    const empty = profileCompletion(
      { coverUrl: undefined, bio: 'Court', culturalOriginIds: [], siret: undefined },
      [
        { type: 'image' },
        { type: 'image' },
        { type: 'image' },
        { type: 'image' },
        { type: 'image' },
      ],
      [{ isActive: true }, { isActive: false }],
    );
    expect(empty.percent).toBe(0);
    expect(empty.tips.map((t) => t.label)).toEqual([
      'Photo de couverture',
      'Présentation détaillée',
      '+ 1 photo',
      '+ 1 formule',
      'Tes cultures',
      'SIRET (badge pro)',
    ]);
    const full = profileCompletion(
      {
        coverUrl: 'https://exemple.fr/c.jpg',
        bio: 'x'.repeat(150),
        culturalOriginIds: ['senegal'],
        siret: '12345678901234',
      },
      Array.from({ length: 6 }, () => ({ type: 'image' as const })),
      [{ isActive: true }, { isActive: true }],
    );
    expect(full).toEqual({ percent: 100, tips: [] });
  });
});
