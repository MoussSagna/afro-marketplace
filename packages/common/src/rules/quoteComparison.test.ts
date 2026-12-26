import { describe, expect, it } from 'vitest';
import { seedCategories } from '../mocks/seed/catalogue';
import { effectiveQuoteStatus } from './quote';
import {
  cancellationDeadlines,
  compareColumns,
  comparePair,
  groupEventQuotes,
  isWorthComparing,
  pickCompared,
  quoteDaysLeft,
  quoteHighlights,
} from './quoteComparison';

type Entry = Parameters<typeof groupEventQuotes>[0][number];

function entry(
  id: string,
  {
    amount,
    quote = 'sent',
    status = 'received',
    category = 'cat-caterer',
    rating = 0,
    reviews = rating ? 1 : 0,
  }: {
    amount?: number;
    quote?: string;
    status?: string;
    category?: string;
    rating?: number;
    reviews?: number;
  },
) {
  return {
    link: { quoteRequestId: `req-${id}` },
    status,
    provider: { id, categoryIds: [category], ratingAverage: rating, ratingCount: reviews },
    ...(amount && {
      latestQuote: { totalAmount: amount, status: quote, validUntil: '2027-01-10' },
    }),
  } as unknown as Entry;
}
const caterers = (...entries: Entry[]) => groupEventQuotes(entries, seedCategories)[0]!;
const ids = (entries: Entry[]) => entries.map((e) => e.provider.id);

describe('groupEventQuotes', () => {
  it('par métier : un DJ ne se compare pas à une troupe de danse', () => {
    const groups = groupEventQuotes(
      [
        entry('dj', { amount: 100, category: 'cat-dj' }),
        entry('danse', { amount: 100, category: 'cat-dance' }),
        entry('traiteur', { amount: 100 }),
      ],
      seedCategories,
    );
    expect(groups.map((g) => g.category.id)).toEqual(['cat-caterer', 'cat-dj', 'cat-dance']);
    expect(groups.some(isWorthComparing)).toBe(false);
  });

  it('du moins cher au plus cher, les expirés à la fin ; refusé et réservé n’y sont plus', () => {
    const group = caterers(
      entry('cher', { amount: 300 }),
      entry('expire', { amount: 100, quote: 'expired' }),
      entry('retenu', { amount: 200, status: 'retained' }),
      entry('refuse', { amount: 50, quote: 'declined' }),
      entry('reserve', { amount: 50, quote: 'accepted', status: 'booked' }),
      entry('attendu', { status: 'requested' }),
    );
    expect(ids(group.received)).toEqual(['retenu', 'cher', 'expire']);
    expect(ids(group.waiting)).toEqual(['attendu']);
    expect(ids(group.booked)).toEqual(['reserve']);
  });

  it('à comparer dès 2 devis, dont un encore valable', () => {
    const valid = entry('a', { amount: 100 });
    const expired = (id: string) => entry(id, { amount: 100, quote: 'expired' });
    expect(isWorthComparing(caterers(valid))).toBe(false);
    expect(isWorthComparing(caterers(valid, expired('b')))).toBe(true);
    expect(isWorthComparing(caterers(expired('b'), expired('c')))).toBe(false);
  });
});

describe('deux devis face à face', () => {
  const group = caterers(
    entry('a', { amount: 100 }),
    entry('b', { amount: 200 }),
    entry('c', { amount: 50, quote: 'expired' }),
  );
  const requests = ['a', 'b', 'c'].map((id) => ({
    request: { id: `req-${id}` },
    latestQuote: { id: `quote-${id}` },
    conversationId: `conv-${id}`,
  })) as unknown as Parameters<typeof compareColumns>[1];
  const columns = compareColumns(group, requests);
  const shown = (pair: typeof columns) => pair.map((c) => c.entry.provider.id);

  it('une colonne par devis, avec sa demande ; sans demande connue, pas de colonne', () => {
    expect(columns.map((c) => [c.quote.id, c.conversationId, c.expired])).toEqual([
      ['quote-a', 'conv-a', false],
      ['quote-b', 'conv-b', false],
      ['quote-c', 'conv-c', true],
    ]);
    expect(shown(compareColumns(group, requests.slice(1)))).toEqual(['b', 'c']);
  });

  it('les deux premiers, puis ceux que l’on choisit ; le même des deux côtés échange', () => {
    expect(shown(comparePair(columns, []))).toEqual(['a', 'b']);
    const picked = pickCompared(comparePair(columns, []), 1, 'c');
    expect(shown(comparePair(columns, picked))).toEqual(['a', 'c']);
    const swapped = pickCompared(comparePair(columns, picked), 0, 'c');
    expect(shown(comparePair(columns, swapped))).toEqual(['c', 'a']);
  });

  it('un devis choisi qui disparaît est remplacé ; il peut n’en rester qu’un, ou aucun', () => {
    expect(shown(comparePair(columns.slice(0, 2), ['c', 'a']))).toEqual(['b', 'a']);
    expect(shown(comparePair(columns.slice(0, 1), ['c', 'a']))).toEqual(['a']);
    expect(comparePair([], ['c', 'a'])).toEqual([]);
  });
});

describe('quoteHighlights', () => {
  it('le moins cher et le mieux noté, sans compter les devis expirés', () => {
    const group = caterers(
      entry('a', { amount: 100, rating: 4.2 }),
      entry('b', { amount: 200, rating: 4.8 }),
      entry('c', { amount: 50, rating: 5, quote: 'expired' }),
    );
    expect(quoteHighlights(group)).toEqual({ cheapestId: 'a', bestRatedId: 'b' });
  });

  it('égalité : pas de « moins cher » ; à note égale, le plus d’avis', () => {
    const group = caterers(
      entry('a', { amount: 100, rating: 4.5, reviews: 2 }),
      entry('b', { amount: 100, rating: 4.5, reviews: 9 }),
    );
    expect(quoteHighlights(group)).toEqual({ cheapestId: undefined, bestRatedId: 'b' });
  });

  it('un seul devis valable, ou personne de noté : rien', () => {
    expect(quoteHighlights(caterers(entry('a', { amount: 100, rating: 5 })))).toEqual({});
    const unrated = caterers(entry('a', { amount: 100 }), entry('b', { amount: 200 }));
    expect(quoteHighlights(unrated).bestRatedId).toBeUndefined();
  });
});

describe('dates', () => {
  it('le dernier jour, le devis vaut encore ; le lendemain, il a expiré', () => {
    const quote = { status: 'sent' as const, validUntil: '2027-01-10' };
    expect(quoteDaysLeft('2027-01-10', '2027-01-10')).toBe(0);
    expect(effectiveQuoteStatus(quote, '2027-01-10')).toBe('sent');
    expect(effectiveQuoteStatus(quote, '2027-01-11')).toBe('expired');
    expect(effectiveQuoteStatus({ ...quote, status: 'accepted' }, '2027-01-11')).toBe('accepted');
  });

  it('annulation : des dates, sans les échéances passées', () => {
    const deadlines = (today: string) => cancellationDeadlines('moderate', '2027-03-10', today);
    expect(deadlines('2026-12-25')).toEqual([
      { refundPercent: 100, until: '2027-02-08' },
      { refundPercent: 50, until: '2027-02-24' },
    ]);
    expect(deadlines('2027-02-09')).toEqual([{ refundPercent: 50, until: '2027-02-24' }]);
    expect(deadlines('2027-02-25')).toEqual([]);
  });
});
