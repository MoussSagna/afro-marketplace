import { describe, expect, it } from 'vitest';
import { seedCategories } from '../mocks/seed/catalogue';
import type { BudgetPost } from '../rules/eventFinances';
import {
  budgetSplitFormSchema,
  emptyBudgetSplitRow,
  expenseFormSchema,
  expensePostOptions,
  initialBudgetSplit,
  initialExpenseForm,
  initialPaymentForm,
  paymentFormSchema,
  unallocatedOf,
  type BudgetSplitRow,
  type ExpenseFormValues,
} from './budgetForm';
import { categoryGroups } from './eventPlanning';

const groups = categoryGroups(seedCategories);
const [first, second] = [groups[0]!, groups[1]!];

describe('formulaire d’une dépense', () => {
  const TODAY = '2026-12-25';
  const parse = (change: Partial<ExpenseFormValues>) =>
    expenseFormSchema(TODAY).safeParse({
      ...initialExpenseForm(),
      label: 'Alliances',
      amount: '1 200',
      ...change,
    });

  it('rien, un acompte, ou tout est déjà payé', () => {
    expect(parse({ dueOn: '2027-02-05' }).data).toEqual({
      label: 'Alliances',
      amount: 120_000,
      dueOn: '2027-02-05',
    });
    expect(parse({ paid: 'part', paidAmount: '300,50' }).data).toMatchObject({
      paid: { amount: 30_050, paidOn: TODAY },
    });
    // Tout est payé : plus d'échéance, même si une date avait été choisie avant.
    const full = parse({ paid: 'full', dueOn: '2027-02-05' }).data!;
    expect(full.paid).toEqual({ amount: 120_000, paidOn: TODAY });
    expect(full).not.toHaveProperty('dueOn');
  });

  it('le poste : une famille, un poste du client, ou « Autre »', () => {
    expect(parse({ post: 'group:g1' }).data).toMatchObject({ groupId: 'g1' });
    expect(parse({ post: 'post:p1' }).data).toMatchObject({ postId: 'p1' });
    expect(Object.keys(parse({ post: '' }).data!)).toEqual(['label', 'amount']);
    const options = expensePostOptions(seedCategories, [
      { id: 'p1', label: 'Fleurs', plannedAmount: null },
      { id: 'p2', groupId: first.id, plannedAmount: null },
    ]);
    expect(options.slice(-2)).toEqual([
      { value: 'post:p1', label: 'Fleurs' },
      { value: '', label: 'Autre' },
    ]);
    expect(options).toHaveLength(groups.length + 2);
  });

  it.each([
    [{ label: ' ' }, 'label'],
    [{ amount: '' }, 'amount'],
    [{ amount: 'abc', paid: 'full' as const }, 'amount'],
    [{ paid: 'part' as const, paidAmount: '' }, 'paidAmount'],
    [{ paid: 'part' as const, paidAmount: '1201' }, 'paidAmount'],
  ])('erreur sous le bon champ : %o', (change, field) => {
    const fields = parse(change).error!.issues.map((issue) => issue.path.join('.'));
    expect(fields).toEqual([field]);
  });

  it('modifier : reprend la dépense', () => {
    const expense = { id: 'e', label: 'Salle', amount: 280_050, postId: 'p1', payments: [] };
    expect(initialExpenseForm(expense)).toMatchObject({ amount: '2800,50', post: 'post:p1' });
  });
});

describe('répartir mon budget', () => {
  const schema = budgetSplitFormSchema(seedCategories);
  const row = (change: Partial<BudgetSplitRow>): BudgetSplitRow => ({
    ...emptyBudgetSplitRow,
    ...change,
  });
  const family = (planned: string, removable = false) =>
    row({ kind: 'group', groupId: first.id, name: first.name, planned, removable });

  it('ne retire ni une famille souhaitée, ni un poste qui sert', () => {
    const post = (change: Partial<BudgetPost>) =>
      ({ kind: 'group', planned: null, lines: [], quotes: [], ...change }) as unknown as BudgetPost;
    const { rows } = initialBudgetSplit(
      {
        posts: [
          post({ groupId: first.id, planned: 60_000 }),
          post({ groupId: second.id }),
          post({ kind: 'custom', postId: 'p1', label: 'Fleurs' }),
          post({ kind: 'other', lines: [{}] as BudgetPost['lines'] }),
        ],
      },
      [first.id],
      seedCategories,
    );
    expect(rows.map((r) => [r.name, r.planned, r.removable])).toEqual([
      [first.name, '600', false],
      [second.name, '', true],
      ['Fleurs', '', true],
      ['Autre', '', false],
    ]);
  });

  it('traduit les lignes ; une famille souhaitée sans montant n’est pas enregistrée', () => {
    const rows = [
      family(''),
      row({ kind: 'group', groupId: second.id, name: second.name, planned: '1 500' }),
      row({ postId: 'p1', name: 'Fleurs', planned: '' }),
    ];
    expect(schema.parse({ rows }).posts).toEqual([
      { groupId: second.id, plannedAmount: 150_000 },
      { id: 'p1', label: 'Fleurs', plannedAmount: null },
    ]);
  });

  it('un poste ajouté au nom d’une famille devient cette famille ; « autre » devient « Autre »', () => {
    const rows = [row({ name: second.name.toUpperCase(), planned: '10' }), row({ name: 'autre' })];
    expect(schema.parse({ rows }).posts).toEqual([
      { groupId: second.id, plannedAmount: 1_000 },
      { plannedAmount: null },
    ]);
  });

  it.each([
    [[row({ name: ' ' })], 'rows.0.name'],
    [[family('abc')], 'rows.0.planned'],
    [[family('100001')], 'rows.0.planned'],
    [[family('1'), row({ name: first.name })], 'rows.1.name'],
    [[row({ name: 'Fleurs' }), row({ name: 'fleurs ' })], 'rows.1.name'],
  ])('erreur sous le bon champ (%#)', (rows, field) => {
    const fields = schema.safeParse({ rows }).error!.issues.map((issue) => issue.path.join('.'));
    expect(fields).toEqual([field]);
  });

  it('« Pas encore réparti » suit la saisie', () => {
    const rows = [{ planned: '6000' }, { planned: '' }, { planned: 'abc' }];
    expect(unallocatedOf(1_500_000, rows)).toEqual({ planned: 600_000, unallocated: 900_000 });
    expect(unallocatedOf(null, rows).unallocated).toBeNull();
  });
});

describe('formulaire d’un paiement', () => {
  const TODAY = '2026-12-25';
  const booking = {
    source: 'booking' as const,
    id: 'bk1',
    remaining: 65_000,
    due: [
      { kind: 'deposit' as const, amount: 19_500 },
      { kind: 'balance' as const, amount: 45_500, on: '2027-03-05' },
    ],
  };
  const parse = (change: Partial<ReturnType<typeof initialPaymentForm>>) =>
    paymentFormSchema(booking, TODAY).safeParse({
      ...initialPaymentForm(booking, TODAY),
      ...change,
    });

  it('pré-rempli avec l’acompte, payé aujourd’hui', () => {
    expect(initialPaymentForm(booking, TODAY)).toEqual({
      amount: '195',
      paidOn: TODAY,
      method: '',
    });
    expect(parse({}).data).toEqual({ bookingId: 'bk1', amount: 19_500, paidOn: TODAY });
    expect(parse({ method: 'cash' }).data).toMatchObject({ method: 'cash' });
    const expense = { ...booking, source: 'manual' as const, id: 'exp1' };
    expect(
      paymentFormSchema(expense, TODAY).safeParse(initialPaymentForm(expense, TODAY)).data,
    ).toMatchObject({ expenseId: 'exp1' });
  });

  it.each([
    [{ amount: '' }, 'amount', /Indique un montant/],
    [{ amount: '650,01' }, 'amount', /dépasse ce qui reste à payer/],
    [{ paidOn: '' }, 'paidOn', /Choisis une date/],
    [{ paidOn: '2027-01-05' }, 'paidOn', /dans le futur/],
  ])('%o : refusé sous le champ « %s »', (change, field, message) => {
    const issues = parse(change).error!.issues;
    expect(issues).toHaveLength(1);
    expect(issues[0]!.path).toEqual([field]);
    expect(issues[0]!.message).toMatch(message);
  });
});
