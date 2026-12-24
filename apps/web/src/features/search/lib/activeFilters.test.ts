import type { Category, CulturalOrigin } from '@afro/common';
import { describe, expect, it } from 'vitest';
import { activeFilters, budgetLabel, handleLabel, ratingLabel } from './activeFilters';

const nbsp = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');

describe('libellés des filtres', () => {
  it('note : N étoiles et plus, 4,5 et plus, 5 étoiles', () => {
    expect(ratingLabel(1)).toBe('1 étoile et plus');
    expect(ratingLabel(4)).toBe('4 étoiles et plus');
    expect(ratingLabel(4.5)).toBe('4,5 et plus');
    expect(ratingLabel(5)).toBe('5 étoiles');
  });

  it('budget : fourchette, minimum seul, maximum seul', () => {
    expect(nbsp(budgetLabel(50_000, 200_000)!)).toBe('500 € – 2 000 €');
    expect(nbsp(budgetLabel(50_000)!)).toBe('Dès 500 €');
    expect(nbsp(budgetLabel(undefined, 200_000)!)).toBe('Jusqu’à 2 000 €');
    expect(budgetLabel()).toBeUndefined();
    expect(nbsp(handleLabel(500_000))).toBe('5 000 € et +');
  });
});

describe('filtres actifs', () => {
  const categories = [{ id: 'c1', slug: 'traiteurs', name: 'Traiteurs' }] as Category[];
  const origins = [
    { id: 'o1', slug: 'senegal', name: 'Sénégal' },
    { id: 'o2', slug: 'mali', name: 'Mali' },
  ] as CulturalOrigin[];

  it('une puce par filtre, avec ce que retire sa croix', () => {
    const list = activeFilters(
      {
        category: 'traiteurs',
        city: 'Paris',
        budgetMin: 50_000,
        budgetMax: 200_000,
        minRating: 4,
        origins: ['senegal', 'mali'],
        verifiedOnly: true,
        sort: 'rating',
        page: 2,
      },
      { categories, origins },
    );
    expect(list.map((f) => nbsp(f.label))).toEqual([
      'Traiteurs',
      'Paris',
      '500 € – 2 000 €',
      '4 étoiles et plus',
      'Sénégal',
      'Mali',
      'Profil vérifié',
    ]);
    expect(list.find((f) => f.key === 'budget')!.remove).toEqual({
      budgetMin: undefined,
      budgetMax: undefined,
    });
    // Retirer une origine garde les autres ; retirer la dernière enlève le filtre.
    expect(list.find((f) => f.key === 'origin-senegal')!.remove).toEqual({ origins: ['mali'] });
    expect(activeFilters({ origins: ['mali'] })[0]!.remove).toEqual({ origins: undefined });
  });

  it('une puce par sous-catégorie et par langue, chacune retirable seule', () => {
    const list = activeFilters(
      { subcategories: ['traiteurs', 'inconnue'], languages: ['wolof', 'en'] },
      { categories },
    );
    expect(list.map((f) => f.label)).toEqual([
      'Traiteurs',
      'inconnue',
      'Parle wolof',
      'Parle anglais',
    ]);
    expect(list.find((f) => f.key === 'subcategory-traiteurs')!.remove).toEqual({
      subcategories: ['inconnue'],
    });
    expect(list.find((f) => f.key === 'language-en')!.remove).toEqual({ languages: ['wolof'] });
    expect(activeFilters({ languages: ['en'] })[0]!.remove).toEqual({ languages: undefined });
  });

  it('zone de déplacement : une puce, sa croix ne retire que la zone', () => {
    const list = activeFilters({ city: 'Paris', travelTo: { lat: 48.85, lng: 2.35 } });
    expect(list.map((f) => f.label)).toEqual(['Paris', 'Se déplace jusqu’à Paris']);
    expect(list[1]!.remove).toEqual({ travelTo: undefined });
  });

  it('type d’événement : une puce par type', () => {
    const list = activeFilters({ eventTypes: ['wedding', 'baptism'] });
    expect(list.map((f) => f.label)).toEqual(['Mariage', 'Baptême']);
    expect(list[0]!.remove).toEqual({ eventTypes: ['baptism'] });
  });

  it('page catégorie : pas de puce pour la catégorie imposée', () => {
    expect(activeFilters({ category: 'traiteurs' }, { categories, lockedCategory: true })).toEqual(
      [],
    );
  });
});
