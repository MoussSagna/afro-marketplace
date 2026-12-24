import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { isProviderPublic } from '../../rules';
import { travelsTo } from '../../utils/distance';
import { normalizeText } from '../../mocks/search';
import { ApiError } from '../ApiClient';
import type { ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** Catalogue et recherche (S3) : lecture seule, aucun compte nécessaire. */
export function catalogueContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const publishedCount = seed.providers.filter(isProviderPublic).length;

  describe('catégories et origines', () => {
    it('liste les 8 groupes, puis leurs sous-catégories', async () => {
      const categories = await h.newClient().listCategories();
      const groups = categories.filter((c) => !c.parentId);
      expect(groups.map((c) => c.slug)).toEqual([
        'organisation-lieux',
        'traiteur-boissons',
        'mode-tenues',
        'deco-location',
        'musique-animation',
        'beaute-soins',
        'photo-video',
        'services-evenementiels',
      ]);
      const groupIds = new Set(groups.map((g) => g.id));
      const children = categories.filter((c) => c.parentId);
      expect(children.length).toBe(seed.categories.length - 8);
      expect(children.every((c) => groupIds.has(c.parentId!))).toBe(true);
    });

    it('liste les origines culturelles', async () => {
      const origins = await h.newClient().listCulturalOrigins();
      expect(origins.map((o) => o.slug).sort()).toEqual(
        seed.culturalOrigins.map((o) => o.slug).sort(),
      );
    });
  });

  describe('prestataires à la une', () => {
    it('8 prestataires publiés, les mieux notés d’abord', async () => {
      const featured = await h.newClient().listFeaturedProviders();
      expect(featured).toHaveLength(8);
      const ratings = featured.map((p) => p.ratingAverage);
      expect(ratings).toEqual([...ratings].sort((a, b) => b - a));
      expect(featured.every((p) => p.summary === undefined || p.summary.length <= 200)).toBe(true);
    });
  });

  describe('recherche', () => {
    it('sans filtre : tous les prestataires publiés, 12 par page', async () => {
      const result = await h.newClient().searchProviders({});
      expect(result.total).toBe(publishedCount);
      expect(result.items).toHaveLength(Math.min(12, publishedCount));
      expect(result).toMatchObject({ page: 1, pageSize: 12 });
    });

    it('par catégorie principale : inclut ses sous-catégories', async () => {
      const api = h.newClient();
      const categories = await api.listCategories();
      const group = categories.find((c) => c.slug === 'traiteur-boissons')!;
      const ids = new Set([
        group.id,
        ...categories.filter((c) => c.parentId === group.id).map((c) => c.id),
      ]);
      const result = await api.searchProviders({ category: 'traiteur-boissons', pageSize: 50 });
      expect(result.total).toBeGreaterThan(0);
      expect(result.items.every((p) => p.categoryIds.some((id) => ids.has(id)))).toBe(true);
    });

    it('plusieurs sous-catégories : au moins une ; toutes inconnues → aucun résultat', async () => {
      const api = h.newClient();
      const categories = await api.listCategories();
      const ids = new Set(
        categories.filter((c) => ['traiteurs', 'patisserie'].includes(c.slug)).map((c) => c.id),
      );
      const one = await api.searchProviders({ subcategories: ['traiteurs'], pageSize: 50 });
      const both = await api.searchProviders({
        category: 'traiteur-boissons',
        subcategories: ['traiteurs', 'patisserie'],
        pageSize: 50,
      });
      expect(both.total).toBeGreaterThan(one.total);
      expect(both.items.every((p) => p.categoryIds.some((id) => ids.has(id)))).toBe(true);
      expect(await api.searchProviders({ subcategories: ['inconnue'] })).toMatchObject({
        total: 0,
      });
    });

    it('langues : le prestataire parle au moins une des langues choisies', async () => {
      const languages = ['wolof', 'lingala'];
      const expected = seed.providers
        .filter((p) => isProviderPublic(p) && p.languages.some((l) => languages.includes(l)))
        .map((p) => p.slug)
        .sort();
      const result = await h.newClient().searchProviders({ languages, pageSize: 50 });
      expect(expected.length).toBeGreaterThan(0);
      expect(result.items.map((p) => p.slug).sort()).toEqual(expected);
    });

    it('catégorie inconnue : aucun résultat', async () => {
      const result = await h.newClient().searchProviders({ category: 'inconnue' });
      expect(result).toMatchObject({ total: 0, items: [] });
    });

    it('le texte cherché ignore les accents et les majuscules', async () => {
      const api = h.newClient();
      const accents = await api.searchProviders({ q: 'Sénégal', pageSize: 50 });
      const plain = await api.searchProviders({ q: 'senegal', pageSize: 50 });
      expect(accents.total).toBeGreaterThan(0);
      expect(plain.items.map((p) => p.id)).toEqual(accents.items.map((p) => p.id));
    });

    it('par ville', async () => {
      const result = await h.newClient().searchProviders({ city: 'montreuil', pageSize: 50 });
      expect(result.total).toBeGreaterThan(0);
      expect(result.items.every((p) => normalizeText(p.city).includes('montreuil'))).toBe(true);
    });

    it('zone de déplacement : la ville, plus ceux dont le rayon couvre le lieu', async () => {
      const api = h.newClient();
      const PARIS = { lat: 48.8534, lng: 2.3488 };
      const city = await api.searchProviders({ city: 'Paris', pageSize: 50 });
      const result = await api.searchProviders({ city: 'Paris', travelTo: PARIS, pageSize: 50 });
      expect(result.total).toBeGreaterThan(city.total);
      const expected = seed.providers
        .filter(
          (p) =>
            isProviderPublic(p) && (normalizeText(p.city).includes('paris') || travelsTo(p, PARIS)),
        )
        .map((p) => p.slug)
        .sort();
      expect(result.items.map((p) => p.slug).sort()).toEqual(expected);
    });

    it('type d’événement : au moins un des types, ou non précisé', async () => {
      const types = ['funeral', 'baptism'] as const;
      const expected = seed.providers
        .filter(
          (p) =>
            isProviderPublic(p) &&
            (p.eventTypes.length === 0 || p.eventTypes.some((t) => types.includes(t as never))),
        )
        .map((p) => p.slug)
        .sort();
      const result = await h.newClient().searchProviders({ eventTypes: [...types], pageSize: 50 });
      expect(expected.length).toBeLessThan(publishedCount);
      expect(result.items.map((p) => p.slug).sort()).toEqual(expected);
    });

    it('budget : garde les prix sous le budget et les prestataires « sur devis »', async () => {
      const result = await h.newClient().searchProviders({ budgetMax: 50_000, pageSize: 50 });
      expect(result.items.every((p) => p.priceFrom === undefined || p.priceFrom <= 50_000)).toBe(
        true,
      );
    });

    it('budget minimum et maximum : la fourchette, plus les « sur devis »', async () => {
      const api = h.newClient();
      const all = await api.searchProviders({ pageSize: 50 });
      const result = await api.searchProviders({
        budgetMin: 50_000,
        budgetMax: 150_000,
        pageSize: 50,
      });
      expect(result.total).toBeGreaterThan(0);
      expect(result.total).toBeLessThan(all.total);
      for (const p of result.items) {
        if (p.priceFrom !== undefined) {
          expect(p.priceFrom).toBeGreaterThanOrEqual(50_000);
          expect(p.priceFrom).toBeLessThanOrEqual(150_000);
        }
      }
      // Les « sur devis » ne sont jamais exclus par le budget.
      const quoteOnly = all.items.filter((p) => p.priceFrom === undefined).map((p) => p.id);
      expect(result.items.map((p) => p.id)).toEqual(expect.arrayContaining(quoteOnly));
    });

    it('histogramme des prix : 20 tranches, budget ignoré, autres filtres appliqués', async () => {
      const api = h.newClient();
      const all = await api.searchProviders({ pageSize: 50 });
      const histogram = await api.getPriceHistogram({});
      expect(histogram).toHaveLength(20);
      const priced = all.items.filter((p) => p.priceFrom !== undefined).length;
      expect(histogram.reduce((sum, n) => sum + n, 0)).toBe(priced);
      // Le budget ne change rien : la fourchette se colore sur l'histogramme complet.
      expect(await api.getPriceHistogram({ budgetMin: 100_000, budgetMax: 200_000 })).toEqual(
        histogram,
      );
      // Une catégorie inconnue : 20 tranches vides.
      expect(await api.getPriceHistogram({ category: 'inconnue' })).toEqual(Array(20).fill(0));
    });

    it('tri par prix croissant, les « sur devis » à la fin', async () => {
      const result = await h.newClient().searchProviders({ sort: 'price_asc', pageSize: 50 });
      const prices = result.items.map((p) => p.priceFrom ?? Infinity);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });

    it('pagination : la page 2 continue la page 1', async () => {
      const api = h.newClient();
      const all = await api.searchProviders({ pageSize: 10 });
      const page2 = await api.searchProviders({ pageSize: 5, page: 2 });
      expect(page2.items.map((p) => p.id)).toEqual(all.items.slice(5, 10).map((p) => p.id));
    });

    it('refuse des filtres invalides', async () => {
      const error = await errorOf(h.newClient().searchProviders({ pageSize: 500 }));
      expect(error).toMatchObject({ status: 400, code: 'invalid_filters' });
    });
  });

  describe('fiche prestataire', () => {
    it('renvoie le profil public, les formules actives et les photos dans l’ordre', async () => {
      const details = await h.newClient().getProviderBySlug('saveurs-de-dakar');
      expect(details.profile).toMatchObject({
        id: h.id('prov-saveurs-de-dakar'),
        displayName: 'Saveurs de Dakar',
        status: 'published',
      });
      // Jamais les champs internes.
      expect(details.profile).not.toHaveProperty('siret');
      expect(details.profile).not.toHaveProperty('rejectionReason');
      expect(details.offerings.length).toBeGreaterThan(0);
      expect(details.offerings.every((o) => o.isActive)).toBe(true);
      const orders = details.media.map((m) => m.order);
      expect(orders).toEqual([...orders].sort((a, b) => a - b));
    });

    it('404 pour un prestataire inconnu ou non publié', async () => {
      const api = h.newClient();
      for (const slug of ['inconnu', 'saveurs-du-benin', 'kompa-vibes-haiti']) {
        const error = await errorOf(api.getProviderBySlug(slug));
        expect(error).toMatchObject({ status: 404, code: 'provider_not_found' });
      }
    });

    it('les avis publiés, du plus récent au plus ancien, avec prénom et initiale', async () => {
      const reviews = await h.newClient().listProviderReviews(h.id('prov-saveurs-de-dakar'));
      expect(reviews.length).toBeGreaterThan(0);
      const dates = reviews.map((r) => r.createdAt);
      expect(dates).toEqual([...dates].sort().reverse());
      for (const review of reviews) {
        expect(review.status).toBe('published');
        expect(review.author.lastNameInitial).toMatch(/^(.\.)?$/);
      }
    });

    it('les jours indisponibles d’une période ; refuse une période invalide', async () => {
      const api = h.newClient();
      const from = isoDay(new Date());
      const to = isoDay(new Date(Date.now() + 120 * 86_400_000));
      const days = await api.listUnavailableDates(h.id('prov-saveurs-de-dakar'), { from, to });
      expect(days.every((d) => d >= from && d <= to)).toBe(true);
      expect(days).toEqual([...days].sort());

      const error = await errorOf(
        api.listUnavailableDates(h.id('prov-saveurs-de-dakar'), { from: to, to: from }),
      );
      expect(error).toMatchObject({ status: 400, code: 'invalid_range' });
    });
  });
}
