import { mockDb } from '@afro/common/mocks';
import { describe, expect, it } from 'vitest';
import { FEED_FILTERS, feedFilterFromParam, matchesFeedFilter } from './feedFilters';

const categories = mockDb.data.categories;

describe('FEED_FILTERS', () => {
  it('propose les 11 filtres de la maquette, dans l’ordre', () => {
    expect(FEED_FILTERS.map((filter) => filter.label)).toEqual([
      'Tout',
      'Mariage',
      'Anniversaire',
      'Baptême',
      'Traiteur',
      'Décoration',
      'Mode & tenues',
      'Beauté & bien-être',
      'Musique & DJ',
      'Photographie',
      'Autres prestations',
    ]);
  });

  it('ne pointe que vers des catégories principales qui existent dans le catalogue', () => {
    const mainSlugs = new Set(categories.filter((c) => !c.parentId).map((c) => c.slug));
    for (const filter of FEED_FILTERS) {
      if ('category' in filter.search) expect(mainSlugs).toContain(filter.search.category);
    }
  });
});

describe('feedFilterFromParam', () => {
  it('retrouve un filtre par son identifiant', () => {
    expect(feedFilterFromParam('mariage').label).toBe('Mariage');
  });

  it('retombe sur « Tout » si le paramètre manque ou est inconnu', () => {
    expect(feedFilterFromParam(null).id).toBe('tout');
    expect(feedFilterFromParam('n-importe-quoi').id).toBe('tout');
  });
});

describe('matchesFeedFilter', () => {
  it('garde tout le monde pour les filtres traités par la recherche', () => {
    expect(matchesFeedFilter({ categoryIds: ['cat-caterer'] }, 'traiteur', categories)).toBe(true);
    expect(matchesFeedFilter({ categoryIds: ['cat-caterer'] }, 'tout', categories)).toBe(true);
  });

  it('« Autres prestations » garde les familles sans pilule (lieux, services…)', () => {
    expect(matchesFeedFilter({ categoryIds: ['cat-venue'] }, 'autres', categories)).toBe(true);
    expect(matchesFeedFilter({ categoryIds: ['cat-security'] }, 'autres', categories)).toBe(true);
    expect(matchesFeedFilter({ categoryIds: ['cat-planning'] }, 'autres', categories)).toBe(true);
  });

  it('« Autres prestations » écarte les familles qui ont déjà leur pilule', () => {
    expect(matchesFeedFilter({ categoryIds: ['cat-caterer'] }, 'autres', categories)).toBe(false);
    expect(matchesFeedFilter({ categoryIds: ['cat-dj', 'cat-hair'] }, 'autres', categories)).toBe(
      false,
    );
  });

  it('« Autres prestations » garde un prestataire à cheval sur une famille couverte et une autre', () => {
    expect(matchesFeedFilter({ categoryIds: ['cat-dj', 'cat-venue'] }, 'autres', categories)).toBe(
      true,
    );
  });

  it('ignore une catégorie inconnue', () => {
    expect(matchesFeedFilter({ categoryIds: ['cat-inconnue'] }, 'autres', categories)).toBe(false);
  });
});
