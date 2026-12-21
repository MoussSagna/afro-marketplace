import { describe, expect, it } from 'vitest';
import { countActiveFilters, filtersFromParams, paramsFromFilters } from './searchParams';

describe('filtres ↔ adresse', () => {
  it('lit tous les filtres depuis l’adresse', () => {
    const params = new URLSearchParams(
      'q=mariage&categorie=traiteurs&origines=senegal,mali&ville=Paris&date=2027-06-12&budget-min=500&budget=2000&invites=120&note=4&verifie=1&tri=prix-croissant&page=2',
    );
    expect(filtersFromParams(params)).toEqual({
      q: 'mariage',
      category: 'traiteurs',
      origins: ['senegal', 'mali'],
      city: 'Paris',
      date: '2027-06-12',
      budgetMin: 50000, // 500 € en centimes
      budgetMax: 200000, // 2 000 € en centimes
      guests: 120,
      minRating: 4,
      verifiedOnly: true,
      sort: 'price_asc',
      page: 2,
    });
  });

  it('fait l’aller-retour sans perte', () => {
    const query = 'categorie=dj&origines=cameroun&budget-min=150&budget=500&tri=note&page=3';
    expect(paramsFromFilters(filtersFromParams(new URLSearchParams(query))).toString()).toBe(query);
  });

  it('ignore les valeurs invalides au lieu de planter', () => {
    const filters = filtersFromParams(
      new URLSearchParams(
        'budget=abc&budget-min=-2&invites=-3&date=demain&tri=nimporte&page=0&note=9',
      ),
    );
    expect(filters).toEqual({
      q: undefined,
      category: undefined,
      origins: undefined,
      city: undefined,
      date: undefined,
      budgetMin: undefined,
      budgetMax: undefined,
      guests: undefined,
      minRating: 5,
      verifiedOnly: undefined,
      sort: undefined,
      page: undefined,
    });
  });

  it('lit et écrit plusieurs sous-catégories et des langues', () => {
    const query =
      'categorie=traiteur-boissons&sous-categories=traiteurs%2Cpatisserie&langues=wolof%2Cen';
    const filters = filtersFromParams(new URLSearchParams(query));
    expect(filters).toMatchObject({
      category: 'traiteur-boissons',
      subcategories: ['traiteurs', 'patisserie'],
      languages: ['wolof', 'en'],
    });
    expect(paramsFromFilters(filters).toString()).toBe(query);
    // Listes vides ou faites de virgules : pas de filtre.
    expect(filtersFromParams(new URLSearchParams('sous-categories=,&langues=')).subcategories).toBe(
      undefined,
    );
  });

  it('zone de déplacement : « deplacement=lat,lng », 4 décimales, valeurs invalides ignorées', () => {
    const filters = filtersFromParams(
      new URLSearchParams('ville=Paris&deplacement=48.8534,2.3488'),
    );
    expect(filters.travelTo).toEqual({ lat: 48.8534, lng: 2.3488 });
    expect(
      paramsFromFilters({ city: 'Paris', travelTo: { lat: 48.853412, lng: 2.34881 } }).toString(),
    ).toBe('ville=Paris&deplacement=48.8534%2C2.3488');
    for (const bad of ['abc', '48.8', '48.8,', '95,2', '48,2,3']) {
      expect(filtersFromParams(new URLSearchParams({ deplacement: bad })).travelTo).toBeUndefined();
    }
    expect(countActiveFilters({ city: 'Paris', travelTo: { lat: 48.85, lng: 2.35 } })).toBe(2);
  });

  it('types d’événements : des mots français dans l’adresse, inconnus ignorés', () => {
    const filters = filtersFromParams(
      new URLSearchParams('types-evenement=mariage,bapteme,fete,mariage'),
    );
    expect(filters.eventTypes).toEqual(['wedding', 'baptism']);
    expect(paramsFromFilters({ eventTypes: ['corporate', 'funeral'] }).toString()).toBe(
      'types-evenement=entreprise%2Cfunerailles',
    );
    expect(filtersFromParams(new URLSearchParams('types-evenement=fete')).eventTypes).toBe(
      undefined,
    );
    expect(countActiveFilters({ eventTypes: ['wedding', 'baptism'] })).toBe(1);
  });

  it('n’écrit pas les valeurs par défaut (tri par pertinence, page 1)', () => {
    expect(paramsFromFilters({ sort: 'relevance', page: 1 }).toString()).toBe('');
  });

  it('compte les filtres actifs (hors catégorie et tri)', () => {
    expect(countActiveFilters({ category: 'dj', origins: ['mali'], verifiedOnly: true })).toBe(2);
    expect(
      countActiveFilters({ subcategories: ['traiteurs', 'patisserie'], languages: ['wolof'] }),
    ).toBe(2);
  });

  it('le budget compte pour un seul filtre, avec une ou deux bornes', () => {
    expect(countActiveFilters({ budgetMin: 50_000 })).toBe(1);
    expect(countActiveFilters({ budgetMax: 200_000 })).toBe(1);
    expect(countActiveFilters({ budgetMin: 50_000, budgetMax: 200_000 })).toBe(1);
  });
});
