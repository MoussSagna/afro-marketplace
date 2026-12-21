import { describe, expect, it } from 'vitest';
import { addDays } from '../utils/dates';
import { buildSeed } from './seed';
import { normalizeText, priceHistogram, searchProviders } from './search';

const TODAY = '2026-11-22';
const data = buildSeed(new Date(`${TODAY}T12:00:00Z`));
const all = (filters: Parameters<typeof searchProviders>[1] = {}) =>
  searchProviders(data, { pageSize: 50, ...filters });
const slugs = (filters: Parameters<typeof searchProviders>[1] = {}) =>
  all(filters).items.map((p) => p.slug);

describe('searchProviders', () => {
  it('ne montre que les profils publiés', () => {
    const result = all();
    expect(result.total).toBe(data.providers.filter((p) => p.status === 'published').length);
    expect(slugs()).not.toContain('kompa-vibes-haiti'); // en attente de validation
    expect(slugs()).not.toContain('atelier-kente'); // en pause
  });

  it('ne garde que les identifiants demandés (écran Favoris), et jamais un profil non publié', () => {
    const published = data.providers.filter((p) => p.status === 'published');
    const hidden = data.providers.find((p) => p.status !== 'published')!;
    const ids = [published[2]!.id, published[0]!.id, hidden.id, 'prov-inconnu'];
    expect(
      all({ ids })
        .items.map((p) => p.id)
        .sort(),
    ).toEqual([published[0]!.id, published[2]!.id].sort());
    expect(all({ ids: [] }).items).toEqual([]);
  });

  it('filtre par sous-catégorie', () => {
    expect(slugs({ category: 'dj' }).sort()).toEqual(['afro-beats-by-kofi', 'dj-makossa-vibes']);
  });

  it('une catégorie principale inclut ses sous-catégories', () => {
    const show = slugs({ category: 'musique-animation' });
    expect(show).toContain('dj-makossa-vibes'); // DJ
    expect(show).toContain('compagnie-akwaba'); // Danse
    expect(show).not.toContain('saveurs-de-dakar'); // Traiteur
  });

  it('ne renvoie rien pour une catégorie inconnue', () => {
    expect(all({ category: 'inconnue' }).total).toBe(0);
  });

  it('filtre par origine (au moins une des origines cochées)', () => {
    const senegal = slugs({ origins: ['senegal'] });
    expect(senegal).toContain('saveurs-de-dakar');
    expect(senegal).not.toContain('compagnie-akwaba');
    const both = slugs({ origins: ['senegal', 'cote-d-ivoire'] });
    expect(both).toContain('compagnie-akwaba');
  });

  it('plusieurs sous-catégories : au moins une des sous-catégories choisies', () => {
    const traiteurs = slugs({ subcategories: ['traiteurs'] });
    const both = slugs({
      category: 'traiteur-boissons',
      subcategories: ['traiteurs', 'patisserie'],
    });
    expect(both).toEqual(expect.arrayContaining(traiteurs));
    expect(both).toContain('douceurs-creoles'); // pâtisserie
    expect(both.length).toBeGreaterThan(traiteurs.length);
    const ids = new Set(
      data.categories.filter((c) => ['traiteurs', 'patisserie'].includes(c.slug)).map((c) => c.id),
    );
    for (const slug of both) {
      const provider = data.providers.find((p) => p.slug === slug)!;
      expect(provider.categoryIds.some((id) => ids.has(id))).toBe(true);
    }
    expect(all({ subcategories: ['inconnue'] }).total).toBe(0);
  });

  it('filtre par langue parlée (au moins une des langues cochées)', () => {
    const wolof = slugs({ languages: ['wolof'] });
    expect(wolof).toContain('saveurs-de-dakar');
    expect(wolof).not.toContain('chez-tantie-adjoua');
    const either = slugs({ languages: ['wolof', 'lingala'] });
    expect(either.length).toBeGreaterThan(wolof.length);
    for (const slug of either) {
      const provider = data.providers.find((p) => p.slug === slug)!;
      expect(provider.languages.some((l) => l === 'wolof' || l === 'lingala')).toBe(true);
    }
  });

  it('combine catégorie ET origine (« traiteur » et « ivoirien »)', () => {
    expect(slugs({ category: 'traiteurs', origins: ['cote-d-ivoire'] })).toEqual([
      'chez-tantie-adjoua',
    ]);
  });

  it('cherche le texte sans tenir compte des accents ni des majuscules', () => {
    expect(slugs({ q: 'CREOLES' })).toContain('douceurs-creoles');
    expect(slugs({ q: 'thiéboudienne' })).toContain('saveurs-de-dakar');
  });

  it('filtre par ville', () => {
    expect(slugs({ city: 'creteil' })).toEqual(['dj-makossa-vibes']);
  });

  it('zone de déplacement : la ville OU les prestataires qui s’y déplacent', () => {
    const PARIS = { lat: 48.8534, lng: 2.3488 };
    const paris = slugs({ city: 'paris' });
    const withTravel = slugs({ city: 'paris', travelTo: PARIS });
    expect(withTravel).toEqual(expect.arrayContaining(paris));
    expect(withTravel.length).toBeGreaterThan(paris.length);
    expect(withTravel).toContain('dj-makossa-vibes'); // Créteil, se déplace à 80 km
    // Sans ville : seulement ceux dont le rayon couvre le lieu.
    const LYON = { lat: 45.758, lng: 4.8351 };
    for (const slug of slugs({ travelTo: LYON })) {
      const provider = data.providers.find((p) => p.slug === slug)!;
      expect(provider.travelRadiusKm).toBeGreaterThanOrEqual(390);
    }
  });

  it('type d’événement : au moins un des types, et les profils qui n’ont rien précisé', () => {
    const funerals = slugs({ eventTypes: ['funeral'] });
    expect(funerals).toContain('saveurs-de-dakar');
    expect(funerals).toContain('selfie-box-ambiance'); // rien de précisé : reste
    expect(funerals).not.toContain('dj-makossa-vibes');
    expect(slugs({ eventTypes: ['funeral', 'corporate'] })).toContain('dj-makossa-vibes');
  });

  it('chacun des 8 groupes de catégories a au moins un prestataire publié', () => {
    const groups = data.categories.filter((category) => !category.parentId);
    expect(groups).toHaveLength(8);
    for (const group of groups) {
      expect(slugs({ category: group.slug }), group.name).not.toHaveLength(0);
    }
  });

  it('règle n° 3 : exclut les prestataires indisponibles à la date choisie', () => {
    const blocked = addDays(TODAY, 15); // bloqué à la main par Saveurs de Dakar
    expect(slugs({ date: blocked })).not.toContain('saveurs-de-dakar');
    expect(slugs({ date: addDays(TODAY, 17) })).toContain('saveurs-de-dakar');
  });

  it('filtre par budget en gardant les prestataires « sur devis »', () => {
    const result = all({ budgetMax: 30000 });
    for (const provider of result.items) {
      if (provider.priceFrom !== undefined) expect(provider.priceFrom).toBeLessThanOrEqual(30000);
    }
    expect(result.items.map((p) => p.slug)).toContain('awa-diallo-conferenciere');
  });

  it('filtre par budget minimum, sans exclure les « sur devis »', () => {
    const result = all({ budgetMin: 100_000 });
    expect(result.total).toBeGreaterThan(0);
    for (const provider of result.items) {
      if (provider.priceFrom !== undefined) {
        expect(provider.priceFrom).toBeGreaterThanOrEqual(100_000);
      }
    }
    expect(result.items.map((p) => p.slug)).toContain('awa-diallo-conferenciere');
  });

  it('filtre par fourchette de budget (min et max)', () => {
    const result = all({ budgetMin: 50_000, budgetMax: 100_000 });
    const priced = result.items.filter((p) => p.priceFrom !== undefined);
    expect(priced.length).toBeGreaterThan(0);
    expect(priced.every((p) => p.priceFrom! >= 50_000 && p.priceFrom! <= 100_000)).toBe(true);
  });

  it('filtre par nombre d’invités', () => {
    // Le Mafé Truck accueille 300 invités maximum ; Yaoundé Grill n'a pas de limite.
    expect(slugs({ category: 'food-trucks', guests: 400 })).toEqual(['yaounde-grill']);
    expect(slugs({ category: 'food-trucks', guests: 250 }).sort()).toEqual([
      'le-mafe-truck',
      'yaounde-grill',
    ]);
  });

  it('filtre par note minimale et par badge vérifié', () => {
    for (const p of all({ minRating: 4.8 }).items)
      expect(p.ratingAverage).toBeGreaterThanOrEqual(4.8);
    for (const p of all({ verifiedOnly: true }).items) expect(p.isProVerified).toBe(true);
  });

  it('trie par prix croissant, les « sur devis » à la fin', () => {
    const items = all({ sort: 'price_asc' }).items;
    const prices = items.map((p) => p.priceFrom ?? Infinity);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(items.at(-1)?.priceFrom).toBeUndefined();
  });

  it('trie par prix décroissant', () => {
    const prices = all({ sort: 'price_desc' })
      .items.filter((p) => p.priceFrom !== undefined)
      .map((p) => p.priceFrom!);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  it('trie par note', () => {
    const ratings = all({ sort: 'rating' }).items.map((p) => p.ratingAverage);
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a));
  });

  it('pagine les résultats', () => {
    const first = searchProviders(data, { pageSize: 5 });
    const second = searchProviders(data, { pageSize: 5, page: 2 });
    expect(first.items).toHaveLength(5);
    expect(first.total).toBe(all().total);
    expect(second.page).toBe(2);
    expect(second.items[0]?.id).not.toBe(first.items[0]?.id);
    expect(searchProviders(data, { page: 99 }).items).toEqual([]);
  });
});

describe('normalizeText', () => {
  it('retire accents et majuscules', () => {
    expect(normalizeText("  Côte d'Ivoire ")).toBe("cote d'ivoire");
  });
});

describe('priceHistogram', () => {
  it('compte les prestataires avec un prix, par tranche de 250 €, sans tenir compte du budget', () => {
    const histogram = priceHistogram(data, {});
    expect(histogram).toHaveLength(20);
    const priced = all().items.filter((p) => p.priceFrom !== undefined);
    expect(histogram.reduce((sum, n) => sum + n, 0)).toBe(priced.length);
    expect(priceHistogram(data, { budgetMin: 100_000, budgetMax: 120_000 })).toEqual(histogram);
  });

  it('applique les autres filtres', () => {
    const histogram = priceHistogram(data, { category: 'food-trucks' });
    const priced = all({ category: 'food-trucks' }).items.filter((p) => p.priceFrom !== undefined);
    expect(histogram.reduce((sum, n) => sum + n, 0)).toBe(priced.length);
  });
});
