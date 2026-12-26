import { describe, expect, it } from 'vitest';
import { seedCategories } from '../mocks/seed/catalogue';
import {
  addEventExpenseInputSchema,
  addEventPaymentInputSchema,
  saveEventBudgetPostsInputSchema,
} from '../schemas';
import type { EventBudgetBooking, EventExpense, EventFinances, EventPayment } from '../types';
import { categoryGroups } from '../utils/eventPlanning';
import {
  budgetLevel,
  budgetPostBar,
  canRecordPayment,
  dueStep,
  nextPaymentStep,
  paymentSteps,
  projectQuote,
  summarizeEventFinances,
} from './eventFinances';

const groups = categoryGroups(seedCategories);
const groupId = (slug: string) => groups.find((g) => g.slug === slug)!.id;
/** Une sous-catégorie de la famille : c'est ce que porte un prestataire. */
const categoryIn = (slug: string) => seedCategories.find((c) => c.parentId === groupId(slug))!.id;

const FOOD = 'traiteur-boissons';
const VENUE = 'organisation-lieux';
const MUSIC = 'musique-animation';
const FASHION = 'mode-tenues';
const PHOTO = 'photo-video';

type Provider = Parameters<typeof summarizeEventFinances>[0]['details']['providers'][number];

function provider(id: string, slug: string, totalAmount: number, status: 'sent' | 'accepted') {
  return {
    link: { quoteRequestId: `req-${id}` },
    provider: { id, displayName: id, categoryIds: [categoryIn(slug)] },
    latestQuote: { totalAmount, status, validUntil: '2027-01-31' },
  } as unknown as Provider;
}

const payment = (amount: number, paidOn = '2027-01-05'): EventPayment => ({
  id: `pay-${amount}`,
  amount,
  paidOn,
});

const booking = (
  id: string,
  slug: string,
  totalAmount: number,
  extra: Partial<EventBudgetBooking> = {},
): EventBudgetBooking => ({
  id: `book-${id}`,
  quoteRequestId: `req-${id}`,
  providerId: id,
  providerName: id,
  providerCategoryIds: [categoryIn(slug)],
  status: 'confirmed',
  eventDate: '2027-06-12',
  totalAmount,
  depositAmount: totalAmount * 0.3,
  payments: [],
  ...extra,
});

const expense = (
  label: string,
  amount: number,
  extra: Partial<EventExpense> = {},
): EventExpense => ({
  id: `exp-${label}`,
  label,
  amount,
  payments: [],
  ...extra,
});

function summarize({
  total = 1_500_000,
  desiredGroups = [groupId(FOOD)],
  providers = [],
  ...finances
}: {
  total?: number | null;
  desiredGroups?: string[];
  providers?: Provider[];
} & Partial<EventFinances>) {
  return summarizeEventFinances({
    details: { event: { budgetAmount: total, desiredGroups }, providers },
    finances: { posts: [], expenses: [], bookings: [], ...finances },
    categories: seedCategories,
  });
}

/** Les scénarios chiffrés de docs/V2/ROADMAP-V2.md § 10.2, budget de 15 000 €. */
describe('summarizeEventFinances : scénarios de référence', () => {
  const received = provider('Mama', FOOD, 640_000, 'sent');
  const accepted = provider('Dakar', FOOD, 580_000, 'accepted');
  const paidCaterer = booking('Dakar', FOOD, 580_000, { payments: [payment(174_000)] });
  const manual = [
    expense('Salle', 300_000, { groupId: groupId(VENUE) }),
    expense('DJ', 120_000, { groupId: groupId(MUSIC) }),
    expense('Tenues', 250_000, { groupId: groupId(FASHION) }),
  ];

  it.each([
    ['1. rien', {}, [0, 0, 0, 1_500_000, 0, 'ok', 0]],
    [
      '2. deux devis reçus',
      { providers: [received, provider('Dakar', FOOD, 580_000, 'sent')] },
      [0, 1_220_000, 0, 1_500_000, 0, 'ok', 0],
    ],
    [
      '3. un devis accepté',
      { providers: [received, accepted], bookings: [booking('Dakar', FOOD, 580_000)] },
      [580_000, 640_000, 0, 920_000, 580_000, 'ok', 39],
    ],
    [
      '4. acompte payé',
      { providers: [received, accepted], bookings: [paidCaterer] },
      [580_000, 640_000, 174_000, 920_000, 406_000, 'ok', 39],
    ],
    [
      '5. dépenses ajoutées à la main',
      { providers: [received, accepted], bookings: [paidCaterer], expenses: manual },
      [1_250_000, 640_000, 174_000, 250_000, 1_076_000, 'warning', 83],
    ],
    [
      '6. traiteur annulé',
      {
        providers: [received],
        bookings: [{ ...paidCaterer, status: 'cancelled' as const }],
        expenses: manual,
      },
      [670_000, 640_000, 174_000, 830_000, 670_000, 'ok', 45],
    ],
    [
      '7. dépassement',
      {
        providers: [received, accepted],
        bookings: [paidCaterer, booking('Sankofa', PHOTO, 300_000)],
        expenses: manual,
      },
      [1_550_000, 640_000, 174_000, -50_000, 1_376_000, 'over', 103],
    ],
  ] as const)('%s', (_name, input, expected) => {
    const s = summarize(input as Parameters<typeof summarize>[0]);
    expect([s.committed, s.quoted, s.paid, s.remaining, s.toPay, s.level, s.percent]).toEqual(
      expected,
    );
  });

  it('réservation annulée : ce qui a été payé reste visible, sans échéance', () => {
    const s = summarize({ bookings: [{ ...paidCaterer, status: 'cancelled' }] });
    expect(s.cancelled).toMatchObject([{ label: 'Dakar', paid: 174_000, remaining: 0, due: [] }]);
    expect(s.due).toEqual([]);
    // Rien de payé : rien à rappeler.
    const unpaid = summarize({
      bookings: [booking('Dakar', FOOD, 1_000, { status: 'cancelled' })],
    });
    expect(unpaid.cancelled).toEqual([]);
  });
});

describe('summarizeEventFinances : postes', () => {
  it('familles souhaitées ou utilisées, puis postes du client, puis « Autre »', () => {
    const s = summarize({
      desiredGroups: [groupId(PHOTO), groupId(FOOD)],
      providers: [provider('Kofi', MUSIC, 90_000, 'sent')],
      posts: [
        { id: 'post-fleurs', label: 'Fleurs', plannedAmount: 50_000 },
        { id: 'post-food', groupId: groupId(FOOD), plannedAmount: 600_000 },
      ],
      expenses: [
        expense('Bouquets', 60_000, { postId: 'post-fleurs' }),
        expense('Faire-part', 20_000),
        // Un poste supprimé entre-temps : la dépense n'est pas perdue.
        expense('Perdue', 5_000, { postId: 'post-inconnu' }),
      ],
    });
    const catalogueOrder = groups
      .map((g) => g.id)
      .filter((id) => [PHOTO, FOOD, MUSIC].map(groupId).includes(id));
    expect(s.posts.map((p) => p.key)).toEqual([...catalogueOrder, 'post-fleurs', 'other']);
    expect(s.posts.at(-2)).toMatchObject({
      kind: 'custom',
      label: 'Fleurs',
      planned: 50_000,
      committed: 60_000,
      over: true,
    });
    expect(s.posts.at(-1)).toMatchObject({
      kind: 'other',
      planned: null,
      committed: 25_000,
      over: false,
    });
    expect(s.posts.find((p) => p.groupId === groupId(MUSIC))).toMatchObject({
      committed: 0,
      quoted: 90_000,
      quotes: [{ providerName: 'Kofi', amount: 90_000, quoteRequestId: 'req-Kofi' }],
    });
    expect(s.unallocated).toBe(1_500_000 - 650_000);
  });

  it('trop réparti : le montant restant à répartir devient négatif', () => {
    const posts = [{ id: 'p', groupId: groupId(FOOD), plannedAmount: 1_600_000 }];
    expect(summarize({ posts }).unallocated).toBe(-100_000);
  });

  it('sans budget total : ni reste, ni pourcentage, ni alerte', () => {
    expect(summarize({ total: null, expenses: [expense('Salle', 300_000)] })).toMatchObject({
      total: null,
      committed: 300_000,
      remaining: null,
      percent: null,
      unallocated: null,
      level: 'ok',
      toPay: 300_000,
    });
  });
});

describe('summarizeEventFinances : à payer', () => {
  it('les acomptes, puis par date, puis sans date', () => {
    const s = summarize({
      bookings: [
        booking('Dakar', FOOD, 100_000),
        // Acompte entamé : il reste 10 000 dessus, puis le solde.
        booking('Kofi', MUSIC, 100_000, { payments: [payment(20_000)] }),
        // Acompte dépassé : il ne reste que le solde.
        booking('Sankofa', PHOTO, 100_000, { payments: [payment(50_000)] }),
      ],
      expenses: [
        expense('Sans date', 5_000),
        expense('Salle', 40_000, { dueOn: '2027-02-01', payments: [payment(10_000)] }),
        expense('Payée', 7_000, { payments: [payment(7_000)] }),
      ],
    });
    expect(s.due.map((d) => [d.line.label, d.kind, d.amount, d.on])).toEqual([
      ['Dakar', 'deposit', 30_000, undefined],
      ['Kofi', 'deposit', 10_000, undefined],
      ['Salle', 'balance', 30_000, '2027-02-01'],
      ['Dakar', 'balance', 70_000, '2027-06-12'],
      ['Kofi', 'balance', 70_000, '2027-06-12'],
      ['Sankofa', 'balance', 50_000, '2027-06-12'],
      ['Sans date', 'balance', 5_000, undefined],
    ]);
    expect(s.due.reduce((sum, d) => sum + d.amount, 0)).toBe(s.toPay);
  });
});

describe('budgetLevel', () => {
  it.each([
    [1_000, 799, 'ok'],
    [1_000, 800, 'warning'],
    [1_000, 1_000, 'warning'],
    [1_000, 1_001, 'over'],
    [0, 0, 'ok'],
    [0, 1, 'over'],
    [null, 5_000, 'ok'],
  ] as const)('total %s, engagé %s : %s', (total, committed, level) => {
    expect(budgetLevel(total, committed)).toBe(level);
  });
});

describe('canRecordPayment', () => {
  const today = '2026-12-25';
  it('jusqu’au reste à payer, pas au-delà', () => {
    expect(canRecordPayment({ amount: 100, paidOn: today }, 100, today).allowed).toBe(true);
    expect(canRecordPayment({ amount: 101, paidOn: today }, 100, today)).toMatchObject({
      reason: 'payment_too_high',
    });
  });

  it('pas dans le futur (un jour de marge pour le fuseau)', () => {
    expect(canRecordPayment({ amount: 1, paidOn: '2026-12-26' }, 100, today).allowed).toBe(true);
    expect(canRecordPayment({ amount: 1, paidOn: '2026-12-27' }, 100, today)).toMatchObject({
      reason: 'payment_in_future',
    });
  });
});

describe('schémas du budget', () => {
  const messageOf = (result: { error?: { issues: { message: string }[] } }) =>
    result.error?.issues[0]?.message ?? '';

  it.each([
    [{ label: '  ' }, 'Indique à quoi correspond'],
    [{ amount: 0 }, 'Indique un montant'],
    [{ groupId: 'a', postId: 'b' }, 'un seul poste'],
    [{ paid: { amount: 101, paidOn: '2026-12-25' } }, 'dépasse le montant'],
  ])('dépense refusée : %o', (change, message) => {
    const result = addEventExpenseInputSchema.safeParse({ label: 'Salle', amount: 100, ...change });
    expect(messageOf(result)).toContain(message);
  });

  it('un paiement vise une dépense OU une réservation', () => {
    const base = { amount: 100, paidOn: '2026-12-25' };
    expect(messageOf(addEventPaymentInputSchema.safeParse(base))).toContain('une dépense ou');
    const both = { ...base, expenseId: 'a', bookingId: 'b' };
    expect(messageOf(addEventPaymentInputSchema.safeParse(both))).toContain('une dépense ou');
  });

  it('pas deux fois le même poste (majuscules ignorées)', () => {
    const save = (posts: unknown[]) =>
      messageOf(saveEventBudgetPostsInputSchema.safeParse({ posts }));
    const planned = { plannedAmount: null };
    expect(
      save([
        { label: 'Fleurs', ...planned },
        { label: ' FLEURS', ...planned },
      ]),
    ).toContain('déjà');
    expect(save([planned, planned])).toContain('déjà');
    expect(save([{ label: 'Fleurs', groupId: 'a', ...planned }])).toContain('un seul poste');
    expect(save([{ label: 'Fleurs', ...planned }, planned])).toBe('');
  });
});

describe('projectQuote : « si tu l’acceptes »', () => {
  const summary = { total: 1_500_000, committed: 585_000 };

  it('l’exemple de la maquette : 39 → 78 %, 3 350 € restants, 200 € de marge sur le poste', () => {
    expect(projectQuote(summary, { planned: 600_000, committed: 0 }, 580_000)).toEqual({
      committed: 1_165_000,
      percent: 78,
      level: 'ok',
      remaining: 335_000,
      postMargin: 20_000,
    });
  });

  it('dépassement du total et du poste, avec ce qui y est déjà engagé', () => {
    expect(
      projectQuote(summary, { planned: 600_000, committed: 100_000 }, 1_000_000),
    ).toMatchObject({ level: 'over', remaining: -85_000, postMargin: -500_000 });
  });

  it('sans budget total ni montant prévu', () => {
    expect(
      projectQuote({ total: null, committed: 1_000 }, { planned: null, committed: 0 }, 500),
    ).toEqual({ committed: 1_500, percent: null, level: 'ok', remaining: null, postMargin: null });
  });

  it('la projection donne le même engagé qu’une fois le devis accepté', () => {
    const before = summarize({ providers: [provider('Dakar', FOOD, 580_000, 'sent')] });
    const after = summarize({
      providers: [provider('Dakar', FOOD, 580_000, 'accepted')],
      bookings: [booking('Dakar', FOOD, 580_000)],
    });
    const post = before.posts.find((p) => p.quotes.length > 0)!;
    expect(projectQuote(before, post, 580_000)).toMatchObject({
      committed: after.committed,
      percent: after.percent,
      level: after.level,
      remaining: after.remaining,
    });
  });
});

describe('budgetPostBar', () => {
  const bar = (planned: number | null, committed = 0, quoted = 0) =>
    budgetPostBar({ planned, committed, quoted });

  it('l’engagé puis les devis reçus, sans dépasser la barre', () => {
    expect(bar(100_000, 60_000, 20_000)).toEqual({ committed: 60, quoted: 20 });
    expect(bar(100_000, 60_000, 90_000)!.quoted).toBe(40);
    expect(bar(100_000, 160_000)).toEqual({ committed: 100, quoted: 0 });
  });

  it('pas de barre sans montant prévu', () => {
    expect(bar(null)).toBeNull();
    expect(bar(0)).toBeNull();
  });
});

describe('étapes des paiements', () => {
  const payments = (...amounts: number[]) =>
    amounts.map((amount, i) => ({ id: `p${i}`, amount, paidOn: '2026-12-12' }));

  it('les paiements notés', () => {
    expect(paymentSteps({ amount: 100, payments: payments(30, 20, 50) })).toEqual([
      'deposit',
      'installment',
      'balance',
    ]);
    expect(paymentSteps({ amount: 100, payments: payments(100) })).toEqual(['full']);
  });

  it('ce qui reste à payer, et le retard', () => {
    const deposit = { kind: 'deposit' as const, amount: 30 };
    const balance = { kind: 'balance' as const, amount: 70, on: '2027-03-05' };
    const booking = { paid: 0, due: [deposit, balance] };
    expect(dueStep(booking, deposit, '2028-01-01')).toEqual({ step: 'deposit', late: false });
    expect(dueStep(booking, balance, '2027-03-05')).toEqual({ step: 'balance', late: false });
    expect(dueStep(booking, balance, '2027-03-06').late).toBe(true);
    const manual = { paid: 0, due: [{ ...balance, on: undefined }] };
    expect(dueStep(manual, manual.due[0]!, '2028-01-01')).toEqual({ step: 'all', late: false });

    expect(nextPaymentStep(booking)).toBe('deposit');
    expect(nextPaymentStep({ paid: 30, due: [balance] })).toBe('balance');
    expect(nextPaymentStep(manual)).toBe('all');
  });
});
