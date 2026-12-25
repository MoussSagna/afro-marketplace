import { describe, expect, it } from 'vitest';
import { seedCategories } from '../mocks/seed/catalogue';
import { eventInputSchema } from '../schemas/event';
import type { EventDetails } from '../types';
import { suggestedGroups } from '../utils/eventPlanning';
import {
  budgetPercent,
  budgetRangeFromAmount,
  computeEventBudget,
  eventBudgetLineState,
  resolveEventBudget,
  summarizeEventBudget,
} from './event';

describe('budgetRangeFromAmount : la fourchette vue par les prestataires', () => {
  it('suit les bornes de eventBudgetSchema (borne basse comprise)', () => {
    expect(budgetRangeFromAmount(0)).toBe('under_1000');
    expect(budgetRangeFromAmount(99_999)).toBe('under_1000');
    expect(budgetRangeFromAmount(100_000)).toBe('1000_3000');
    expect(budgetRangeFromAmount(299_999)).toBe('1000_3000');
    expect(budgetRangeFromAmount(300_000)).toBe('3000_5000');
    expect(budgetRangeFromAmount(500_000)).toBe('5000_10000');
    expect(budgetRangeFromAmount(1_000_000)).toBe('10000_20000');
    expect(budgetRangeFromAmount(1_999_999)).toBe('10000_20000');
    expect(budgetRangeFromAmount(2_000_000)).toBe('over_20000');
    expect(budgetRangeFromAmount(10_000_000)).toBe('over_20000');
  });

  it('sans montant : « undecided »', () => {
    expect(budgetRangeFromAmount(null)).toBe('undecided');
    expect(budgetRangeFromAmount(undefined)).toBe('undecided');
  });
});

describe('resolveEventBudget', () => {
  it('avec un montant : la fourchette en est déduite (celle envoyée est ignorée)', () => {
    expect(resolveEventBudget({ budget: 'under_1000', budgetAmount: 1_500_000 })).toEqual({
      budget: '10000_20000',
      budgetAmount: 1_500_000,
    });
  });

  it('« Je ne sais pas encore » (null) : undecided, pas de montant', () => {
    expect(resolveEventBudget({ budgetAmount: null }, { budgetAmount: 800_000 })).toEqual({
      budget: 'undecided',
      budgetAmount: null,
    });
  });

  it('sans montant (ancienne app) : garde l’ancien s’il colle à la fourchette, sinon l’efface', () => {
    expect(resolveEventBudget({ budget: '5000_10000' }, { budgetAmount: 800_000 })).toEqual({
      budget: '5000_10000',
      budgetAmount: 800_000,
    });
    expect(resolveEventBudget({ budget: 'over_20000' }, { budgetAmount: 800_000 })).toEqual({
      budget: 'over_20000',
      budgetAmount: null,
    });
    expect(resolveEventBudget({})).toEqual({ budget: undefined, budgetAmount: null });
  });
});

describe('computeEventBudget', () => {
  const quote = (totalAmount: number, status: 'sent' | 'accepted' | 'superseded') => ({
    latestQuote: { totalAmount, status, validUntil: '2027-01-31' },
  });
  const details = (budgetAmount: number | null, providers: object[]) =>
    ({ event: { budgetAmount }, providers }) as unknown as Pick<
      EventDetails,
      'event' | 'providers'
    >;

  it('engagé = somme des devis acceptés seulement', () => {
    const summary = computeEventBudget(
      details(1_500_000, [quote(450_000, 'accepted'), quote(300_000, 'sent'), {}]),
    );
    expect(summary).toEqual({
      total: 1_500_000,
      committed: 450_000,
      pending: 300_000,
      remaining: 1_050_000,
      overBudget: false,
      percent: 30,
    });
  });

  it('dépassement : reste négatif, plus de 100 %', () => {
    const summary = computeEventBudget(
      details(500_000, [quote(400_000, 'accepted'), quote(200_000, 'accepted')]),
    );
    expect(summary).toMatchObject({ remaining: -100_000, overBudget: true, percent: 120 });
  });

  it('sans total : seulement l’engagé', () => {
    expect(computeEventBudget(details(null, [quote(200_000, 'accepted')]))).toEqual({
      total: null,
      committed: 200_000,
      pending: 0,
      remaining: null,
      overBudget: false,
      percent: null,
    });
  });

  it('pending : somme des derniers devis envoyés, jamais comptée dans l’engagé', () => {
    const summary = computeEventBudget(
      details(1_000_000, [
        quote(55_000, 'sent'),
        quote(120_000, 'sent'),
        quote(400_000, 'accepted'),
        quote(90_000, 'superseded'),
        { latestQuote: { totalAmount: 70_000, status: 'declined', validUntil: '2027-01-31' } },
        {},
      ]),
    );
    expect(summary).toMatchObject({
      committed: 400_000,
      pending: 175_000,
      remaining: 600_000,
      percent: 40,
    });
    expect(computeEventBudget(details(null, [quote(55_000, 'sent')]))).toMatchObject({
      pending: 55_000,
      committed: 0,
      percent: null,
    });
  });

  it('total à 0 € : 0 % sans engagement, dépassé dès le premier devis accepté', () => {
    expect(computeEventBudget(details(0, []))).toMatchObject({ percent: 0, overBudget: false });
    expect(computeEventBudget(details(0, [quote(1, 'accepted')]))).toMatchObject({
      percent: 100,
      overBudget: true,
    });
  });
});

describe('budgetPercent : la part engagée', () => {
  it('arrondie, peut dépasser 100 ; budget de 0 : 100 dès qu’un montant est engagé', () => {
    expect(budgetPercent(1_500_000, 540_000)).toBe(36);
    expect(budgetPercent(300_000, 299_000)).toBe(100);
    expect(budgetPercent(100_000, 150_000)).toBe(150);
    expect(budgetPercent(0, 0)).toBe(0);
    expect(budgetPercent(0, 1)).toBe(100);
  });
});

describe('summarizeEventBudget : le budget du résumé (« Mes événements »)', () => {
  it('reprend total et engagé de computeEventBudget (un devis seulement reçu ne compte pas)', () => {
    const input = {
      event: { budgetAmount: 1_500_000 },
      providers: [
        {
          latestQuote: {
            totalAmount: 540_000,
            status: 'accepted' as const,
            validUntil: '2027-01-31',
          },
        },
        {
          latestQuote: { totalAmount: 300_000, status: 'sent' as const, validUntil: '2027-01-31' },
        },
        {},
      ],
    };
    expect(summarizeEventBudget(input)).toEqual({ total: 1_500_000, committed: 540_000 });
    const { total, committed } = computeEventBudget(input);
    expect(summarizeEventBudget(input)).toEqual({ total, committed });
  });

  it('sans budget exact : total null ; sans prestataire : rien d’engagé', () => {
    expect(summarizeEventBudget({ event: { budgetAmount: null }, providers: [] })).toEqual({
      total: null,
      committed: 0,
    });
  });
});

describe('eventBudgetLineState : la ligne d’un prestataire dans l’onglet Budget', () => {
  it('accepté → engagé ; envoyé → devis reçu ; demandé sans devis → en attente', () => {
    expect(
      eventBudgetLineState({
        status: 'booked',
        latestQuote: { totalAmount: 1, status: 'accepted', validUntil: '2027-01-31' },
      }),
    ).toBe('committed');
    expect(
      eventBudgetLineState({
        status: 'received',
        latestQuote: { totalAmount: 1, status: 'sent', validUntil: '2027-01-31' },
      }),
    ).toBe('quoted');
    expect(eventBudgetLineState({ status: 'requested' })).toBe('waiting');
  });

  it('pas contacté, devis refusé ou expiré : pas de ligne', () => {
    expect(eventBudgetLineState({ status: 'added' })).toBeNull();
    expect(
      eventBudgetLineState({
        status: 'closed',
        latestQuote: { totalAmount: 1, status: 'declined', validUntil: '2027-01-31' },
      }),
    ).toBeNull();
    expect(
      eventBudgetLineState({
        status: 'closed',
        latestQuote: { totalAmount: 1, status: 'expired', validUntil: '2027-01-31' },
      }),
    ).toBeNull();
  });
});

describe('suggestedGroups : prestations pré-cochées selon le type', () => {
  const names = (type: Parameters<typeof suggestedGroups>[0]) =>
    suggestedGroups(type, seedCategories).map(
      (id) => seedCategories.find((c) => c.id === id)!.name,
    );

  it('mariage : 7 familles (pas les services événementiels)', () => {
    expect(names('wedding')).toHaveLength(7);
    expect(names('wedding')).not.toContain('Services événementiels');
  });

  it('les autres types, d’après la maquette', () => {
    expect(new Set(names('party'))).toEqual(
      new Set([
        'Organisation & lieux',
        'Traiteur & boissons',
        'Musique & animation',
        'Déco & location',
      ]),
    );
    expect(new Set(names('baptism'))).toEqual(
      new Set(['Organisation & lieux', 'Traiteur & boissons', 'Déco & location', 'Photo & vidéo']),
    );
    expect(new Set(names('birthday'))).toEqual(
      new Set(['Traiteur & boissons', 'Musique & animation', 'Déco & location']),
    );
    expect(new Set(names('conference'))).toEqual(
      new Set([
        'Organisation & lieux',
        'Traiteur & boissons',
        'Services événementiels',
        'Photo & vidéo',
      ]),
    );
    expect(new Set(names('other'))).toEqual(
      new Set(['Organisation & lieux', 'Traiteur & boissons']),
    );
  });

  it('rend les identifiants du catalogue donné (UUID dans Supabase), jamais des sous-catégories', () => {
    const renamed = seedCategories.map((c) => ({
      ...c,
      id: `uuid-${c.id}`,
      parentId: c.parentId && `uuid-${c.parentId}`,
    }));
    expect(suggestedGroups('other', renamed)).toEqual(
      suggestedGroups('other', seedCategories).map((id) => `uuid-${id}`),
    );
    for (const id of suggestedGroups('wedding', seedCategories)) {
      expect(seedCategories.find((c) => c.id === id)!.parentId).toBeUndefined();
    }
  });
});

describe('eventInputSchema : budget exact et prestations', () => {
  const base = {
    type: 'wedding',
    name: 'Mariage',
    date: '2027-06-12',
    city: 'Paris',
    postalCode: '75011',
    guestCount: 120,
  };
  const errorOf = (extra: object) =>
    eventInputSchema.safeParse({ ...base, ...extra }).error?.issues[0]?.message;

  it('montant en centimes, de 0 à 100 000 €, ou null', () => {
    expect(errorOf({ budgetAmount: 1_500_000 })).toBeUndefined();
    expect(errorOf({ budgetAmount: null })).toBeUndefined();
    expect(errorOf({ budgetAmount: 0 })).toBeUndefined();
    expect(errorOf({ budgetAmount: 10_000_000 })).toBeUndefined();
    expect(errorOf({ budgetAmount: 10_000_001 })).toBe('Indique un budget entre 0 et 100 000 €');
    expect(errorOf({ budgetAmount: -1 })).toBe('Indique un budget entre 0 et 100 000 €');
    expect(errorOf({ budgetAmount: 12.5 })).toBe('Indique un budget entre 0 et 100 000 €');
  });

  it('prestations : au moins une, sans doublon, ou absentes (ancienne app)', () => {
    expect(errorOf({ desiredGroups: ['cat-food'] })).toBeUndefined();
    expect(errorOf({})).toBeUndefined();
    expect(errorOf({ desiredGroups: [] })).toBe('Choisis au moins une prestation');
    expect(errorOf({ desiredGroups: ['cat-food', 'cat-food'] })).toBe(
      'Chaque prestation ne peut être choisie qu’une fois',
    );
  });
});
