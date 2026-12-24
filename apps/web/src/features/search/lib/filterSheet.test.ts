import type { Category, CulturalOrigin } from '@afro/common';
import { describe, expect, it } from 'vitest';
import { sectionSummaries, showResultsLabel } from './filterSheet';

const nbsp = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');

describe('résumé des sections du panneau téléphone', () => {
  const categories = [
    { id: 'c1', slug: 'traiteurs', name: 'Traiteurs' },
    { id: 'c2', slug: 'patisserie', name: 'Gâteaux & pâtisserie' },
  ] as Category[];
  const origins = [
    { id: 'o1', slug: 'senegal', name: 'Sénégal' },
    { id: 'o2', slug: 'mali', name: 'Mali' },
  ] as CulturalOrigin[];

  it('sans filtre : une valeur par défaut, rien d’actif', () => {
    const summaries = sectionSummaries({});
    expect(Object.fromEntries(Object.entries(summaries).map(([k, s]) => [k, s.value]))).toEqual({
      category: 'Toutes',
      subcategories: 'Toutes',
      where: 'Partout',
      date: 'Peu importe',
      budget: 'Tous les prix',
      guests: 'Peu importe',
      rating: 'Toutes les notes',
      sort: 'Pertinence',
      origins: 'Toutes',
      languages: 'Toutes',
      eventTypes: 'Tous',
    });
    expect(Object.values(summaries).some((s) => s.active)).toBe(false);
  });

  it('avec des filtres : la valeur choisie, et la section est active', () => {
    const summaries = sectionSummaries(
      {
        category: 'traiteurs',
        city: 'Paris',
        date: '2027-06-12',
        budgetMin: 50_000,
        budgetMax: 200_000,
        guests: 120,
        minRating: 4,
        sort: 'price_asc',
        origins: ['senegal', 'mali'],
        subcategories: ['traiteurs', 'patisserie'],
        languages: ['wolof', 'en'],
        eventTypes: ['wedding', 'funeral'],
      },
      { categories, origins },
    );
    expect(summaries.category).toEqual({ value: 'Traiteurs', active: true });
    expect(summaries.where.value).toBe('Paris');
    expect(summaries.date.value).toBe('12 juin');
    expect(nbsp(summaries.budget.value)).toBe('500 € – 2 000 €');
    expect(summaries.guests.value).toBe('120 invités');
    expect(summaries.rating.value).toBe('4 étoiles et plus');
    expect(summaries.sort).toEqual({ value: 'Prix croissant', active: true });
    expect(summaries.origins.value).toBe('Sénégal, Mali');
    expect(
      sectionSummaries({ city: 'Paris', travelTo: { lat: 48.85, lng: 2.35 } }).where.value,
    ).toBe('Paris + déplacements');
    expect(summaries.subcategories.value).toBe('Traiteurs, Gâteaux & pâtisserie');
    expect(summaries.languages.value).toBe('Wolof, Anglais');
    expect(summaries.eventTypes.value).toBe('Mariage, Funérailles');
    expect(Object.values(summaries).every((s) => s.active)).toBe(true);
    // Le tri par pertinence n'est pas un filtre actif.
    expect(sectionSummaries({ sort: 'relevance' }).sort.active).toBe(false);
  });

  it('le bouton du pied', () => {
    expect(showResultsLabel(undefined)).toBe('Afficher les résultats');
    expect(showResultsLabel(1)).toBe('Afficher 1 prestataire');
    expect(showResultsLabel(12)).toBe('Afficher 12 prestataires');
  });
});
