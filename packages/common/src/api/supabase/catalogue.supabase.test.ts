import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { priceHistogram, searchProviders } from '../../mocks/search';
import { seedUuid } from '../../mocks/seedSql';
import { isProviderAvailable, isProviderPublic } from '../../rules';
import type { ProviderSearchFilters } from '../../types';
import { addDays } from '../../utils/dates';
import { catalogueContract } from '../contract/catalogue.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « catalogue » joués contre Supabase local.
const harness = setupSupabaseHarness();
catalogueContract(harness);

/*
 * Parité : la recherche SQL doit donner EXACTEMENT les mêmes résultats, dans le même ordre,
 * que la recherche du faux serveur (mocks/search.ts) sur le même jeu de démo.
 */
describe('catalogue : mêmes résultats que le faux serveur', () => {
  const seed = buildSeed(new Date());
  const api = harness.newClient();
  const today = new Date().toISOString().slice(0, 10);

  const cases: ProviderSearchFilters[] = [
    {},
    { sort: 'rating', pageSize: 50 },
    { sort: 'price_asc', pageSize: 50 },
    { sort: 'price_desc', pageSize: 50 },
    { category: 'musique-animation', pageSize: 50 },
    { origins: ['senegal', 'mali'], pageSize: 50 },
    { q: 'traiteur', pageSize: 50 },
    { city: 'paris', pageSize: 50 },
    { budgetMax: 80_000, guests: 100, pageSize: 50 },
    { budgetMin: 60_000, sort: 'price_asc', pageSize: 50 },
    { budgetMin: 30_000, budgetMax: 120_000, pageSize: 50 },
    { minRating: 4.5, verifiedOnly: true, pageSize: 50 },
    { date: addDays(today, 20), pageSize: 50 },
    { pageSize: 5, page: 3 },
  ];

  it.each(cases.map((filters) => [JSON.stringify(filters), filters] as const))(
    'recherche %s',
    async (_label, filters) => {
      const expected = searchProviders(seed, filters);
      const actual = await api.searchProviders(filters);
      expect(actual.total).toBe(expected.total);
      expect(actual.items.map((p) => p.id)).toEqual(expected.items.map((p) => seedUuid(p.id)));
    },
  );

  it.each([{}, { category: 'traiteur-boissons' }, { city: 'paris', minRating: 4 }])(
    'même histogramme des prix %j',
    async (filters: ProviderSearchFilters) => {
      expect(await api.getPriceHistogram(filters)).toEqual(priceHistogram(seed, filters));
    },
  );

  it('mêmes jours indisponibles pour chaque prestataire publié (90 jours)', async () => {
    const to = addDays(today, 90);
    for (const provider of seed.providers.filter(isProviderPublic)) {
      const unavailabilities = seed.unavailabilities.filter((u) => u.providerId === provider.id);
      const expected: string[] = [];
      for (let day = today; day <= to; day = addDays(day, 1)) {
        if (!isProviderAvailable({ ...provider, unavailabilities }, day)) expected.push(day);
      }
      const actual = await api.listUnavailableDates(seedUuid(provider.id), { from: today, to });
      expect(actual, provider.slug).toEqual(expected);
    }
  });

  it('mêmes avis, dans le même ordre', async () => {
    const provider = seed.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
    const expected = seed.reviews
      .filter((r) => r.providerId === provider.id && r.status === 'published')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => seedUuid(r.id));
    const actual = await api.listProviderReviews(seedUuid(provider.id));
    expect(actual.map((r) => r.id)).toEqual(expected);
  });
});
