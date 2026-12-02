import type { Category, ProviderCard } from '@afro/common';
import { describe, expect, it } from 'vitest';
import { favoritesView, mainCategoryOf } from './favoritesView';

const category = (id: string, order: number, parentId?: string) =>
  ({ id, slug: id, name: id, order, parentId }) as Category;
const categories = [
  category('food', 1),
  category('food-caterer', 1, 'food'),
  category('music', 2),
  category('music-dj', 1, 'music'),
];
const card = (id: string, categoryIds: string[]) => ({ id, categoryIds }) as ProviderCard;
const cards = [card('a', ['food-caterer']), card('b', ['music-dj']), card('c', ['food'])];

describe('favoritesView', () => {
  it('garde l’ordre des cœurs et ignore les profils introuvables', () => {
    const view = favoritesView(['c', 'zz', 'a', 'b'], cards, categories, null);
    expect(view.items.map((item) => item.id)).toEqual(['c', 'a', 'b']);
    expect(view.total).toBe(3);
  });

  it('un cœur retiré disparaît sans attendre le rechargement des cartes', () => {
    expect(favoritesView(['a'], cards, categories, null).items.map((i) => i.id)).toEqual(['a']);
  });

  it('une pastille par catégorie principale, la plus fournie d’abord, et le filtre', () => {
    const view = favoritesView(['a', 'b', 'c'], cards, categories, 'music');
    expect(view.chips.map((chip) => [chip.category.id, chip.count])).toEqual([
      ['food', 2],
      ['music', 1],
    ]);
    expect(view.items.map((item) => item.id)).toEqual(['b']);
    expect(view.selectedId).toBe('music');
  });

  it('revient à « Tous » quand la catégorie choisie n’a plus de favori', () => {
    const view = favoritesView(['a', 'c'], cards, categories, 'music');
    expect(view.selectedId).toBeNull();
    expect(view.items).toHaveLength(2);
  });

  it('mainCategoryOf remonte à la catégorie parente', () => {
    expect(mainCategoryOf(['music-dj'], categories)?.id).toBe('music');
    expect(mainCategoryOf(['food'], categories)?.id).toBe('food');
    expect(mainCategoryOf(['inconnue'], categories)).toBeUndefined();
  });
});
