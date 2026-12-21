import type { Category } from '@afro/common';
import { describe, expect, it } from 'vitest';
import { LANGUAGE_FILTER_OPTIONS, languageName, toggleInList } from './languages';
import { subcategoryChoice, toggleSubcategory } from './subcategories';

const categories = [
  { id: 'g1', slug: 'traiteur-boissons', name: 'Traiteur & boissons', order: 2 },
  { id: 'g2', slug: 'musique-animation', name: 'Musique & animation', order: 5 },
  { id: 's2', slug: 'patisserie', name: 'Pâtisserie', parentId: 'g1', order: 2 },
  { id: 's1', slug: 'traiteurs', name: 'Traiteurs', parentId: 'g1', order: 1 },
  { id: 's3', slug: 'dj', name: 'DJ', parentId: 'g2', order: 1 },
] as Category[];

describe('Type de prestation (plusieurs sous-catégories)', () => {
  it('rien à proposer sans catégorie', () => {
    expect(subcategoryChoice(categories, {})).toBeUndefined();
    expect(subcategoryChoice(undefined, { category: 'traiteurs' })).toBeUndefined();
  });

  it('un groupe : ses sous-catégories dans l’ordre, aucune cochée', () => {
    const choice = subcategoryChoice(categories, { category: 'traiteur-boissons' })!;
    expect(choice.group.slug).toBe('traiteur-boissons');
    expect(choice.options.map((c) => c.slug)).toEqual(['traiteurs', 'patisserie']);
    expect(choice.selected).toEqual([]);
  });

  it('une sous-catégorie : celles de son groupe, elle déjà cochée', () => {
    const choice = subcategoryChoice(categories, { category: 'traiteurs' })!;
    expect(choice.group.slug).toBe('traiteur-boissons');
    expect(choice.selected).toEqual(['traiteurs']);
    // En cocher une autre : la recherche devient « groupe + 2 sous-catégories ».
    expect(toggleSubcategory(choice, 'patisserie')).toEqual({
      category: 'traiteur-boissons',
      subcategories: ['traiteurs', 'patisserie'],
    });
    // Décocher la seule cochée : tout le groupe.
    expect(toggleSubcategory(choice, 'traiteurs')).toEqual({
      category: 'traiteur-boissons',
      subcategories: undefined,
    });
  });

  it('les sous-catégories déjà cochées priment', () => {
    const choice = subcategoryChoice(categories, {
      category: 'traiteur-boissons',
      subcategories: ['patisserie'],
    })!;
    expect(choice.selected).toEqual(['patisserie']);
  });

  it('page catégorie : un groupe se raffine, une sous-catégorie imposée non', () => {
    const choice = subcategoryChoice(
      categories,
      { category: 'traiteur-boissons' },
      { locked: true },
    )!;
    // La catégorie est imposée par la page : on ne l'écrit pas dans l'adresse.
    expect(toggleSubcategory(choice, 'traiteurs', { locked: true })).toEqual({
      subcategories: ['traiteurs'],
    });
    expect(subcategoryChoice(categories, { category: 'dj' }, { locked: true })).toBeUndefined();
  });
});

describe('Langues parlées', () => {
  it('la liste sans le français (tout le monde le parle)', () => {
    const codes = LANGUAGE_FILTER_OPTIONS.map((l) => l.code);
    expect(codes).not.toContain('fr');
    expect(codes.slice(0, 4)).toEqual(['en', 'wolof', 'bambara', 'lingala']);
  });

  it('le nom d’une langue, ou son code si inconnu', () => {
    expect(languageName('wolof')).toBe('Wolof');
    expect(languageName('klingon')).toBe('klingon');
  });

  it('cocher / décocher dans une liste', () => {
    expect(toggleInList(undefined, 'wolof')).toEqual(['wolof']);
    expect(toggleInList(['wolof', 'en'], 'wolof')).toEqual(['en']);
    expect(toggleInList(['en'], 'en')).toBeUndefined();
  });
});
