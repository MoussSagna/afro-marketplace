import type { BudgetPost } from '@afro/common';
import { describe, expect, it } from 'vitest';
import {
  budgetPostBar,
  budgetPostHint,
  dueDisplay,
  overPostsLabel,
  payLabel,
  paymentTitles,
} from './budgetDisplay';

const post = (change: Partial<BudgetPost>): BudgetPost => {
  const base = { planned: 100_000, committed: 0, quoted: 0, lines: [], quotes: [], ...change };
  const over = base.planned !== null && base.committed > base.planned;
  return { key: 'k', kind: 'other', ...base, over };
};
const lines = [{}, {}] as BudgetPost['lines'];
const quotes = [{}] as BudgetPost['quotes'];
const hint = (change: Partial<BudgetPost>) =>
  budgetPostHint(post(change)).replace(/[\u00a0\u202f]/g, ' ');

describe('budgetPostHint', () => {
  it.each([
    [{}, 'Rien pour l’instant'],
    [{ planned: null }, ''],
    [{ planned: null, committed: 5_000, lines }, '2 dépenses'],
    [{ committed: 80_000, lines }, 'Reste 200 €'],
    [{ committed: 100_000, lines }, 'Tout est engagé'],
    [{ committed: 120_000, lines }, '200 € de trop'],
    [{ quoted: 50_000, quotes }, '1 devis reçu : 500 €'],
    [{ committed: 80_000, lines, quoted: 5_000, quotes }, 'Reste 200 € · 1 devis reçu : 50 €'],
  ])('%o : « %s »', (change, expected) => {
    expect(hint(change)).toBe(expected);
  });
});

describe('budgetPostBar', () => {
  it('l’engagé puis les devis reçus, sans dépasser la barre', () => {
    expect(budgetPostBar(post({ committed: 60_000, quoted: 20_000 }))).toEqual({
      committed: 60,
      quoted: 20,
    });
    expect(budgetPostBar(post({ committed: 60_000, quoted: 90_000 }))!.quoted).toBe(40);
    expect(budgetPostBar(post({ committed: 160_000 }))).toEqual({ committed: 100, quoted: 0 });
  });

  it('pas de barre sans montant prévu', () => {
    expect(budgetPostBar(post({ planned: null }))).toBeNull();
    expect(budgetPostBar(post({ planned: 0 }))).toBeNull();
  });
});

describe('paiements', () => {
  const payments = (...amounts: number[]) =>
    amounts.map((amount, i) => ({ id: `p${i}`, amount, paidOn: '2026-12-12' }));

  it('le nom de chaque paiement', () => {
    expect(paymentTitles({ amount: 100, payments: payments(30, 20, 50) })).toEqual([
      'Acompte payé',
      'Versement payé',
      'Solde payé',
    ]);
    expect(paymentTitles({ amount: 100, payments: payments(100) })).toEqual(['Payé en une fois']);
  });

  it('ce qui reste à payer, quand, et le bouton', () => {
    const deposit = { kind: 'deposit' as const, amount: 30 };
    const balance = { kind: 'balance' as const, amount: 70, on: '2027-03-05' };
    const booking = { source: 'booking' as const, paid: 0, due: [deposit, balance] };
    const today = '2026-12-25';
    expect(dueDisplay(booking, deposit, today).title).toBe('Acompte à payer');
    expect(dueDisplay(booking, balance, today)).toEqual({
      title: 'Solde à payer',
      hint: 'Avant le 5 mars 2027',
      late: false,
    });
    expect(dueDisplay(booking, balance, '2027-03-06')).toMatchObject({
      hint: 'En retard : prévu le 5 mars 2027',
      late: true,
    });
    const manual = { source: 'manual' as const, paid: 0, due: [balance] };
    expect(dueDisplay(manual, balance, today)).toMatchObject({
      title: 'À payer',
      hint: 'Le 5 mars 2027',
    });
    expect(dueDisplay(manual, { ...balance, on: undefined }, today).hint).toBe('Pas de date notée');

    expect(payLabel(booking)).toBe('J’ai payé l’acompte');
    expect(payLabel({ paid: 30, due: [balance] })).toBe('J’ai payé le solde');
    expect(payLabel(manual)).toBe('Noter un paiement');
  });
});

it('overPostsLabel : les postes en cause', () => {
  expect(overPostsLabel(['Autre'])).toBe('Un poste est au-dessus : Autre.');
  expect(overPostsLabel(['Mode', 'Photo', 'Autre'])).toBe(
    '3 postes sont au-dessus : Mode, Photo et Autre.',
  );
});
