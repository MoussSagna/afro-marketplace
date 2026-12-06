import { describe, expect, it } from 'vitest';
import { FEED_ASPECTS, distributeInColumns, feedAspectOf, feedColumnsFor } from './masonry';

describe('feedAspectOf', () => {
  it('donne toujours le même format au même prestataire', () => {
    expect(feedAspectOf('prov-saveurs-de-dakar')).toBe(feedAspectOf('prov-saveurs-de-dakar'));
  });

  it('varie les formats sur un ensemble de prestataires (portrait, allongé, carré, paysage)', () => {
    const aspects = new Set(Array.from({ length: 40 }, (_, i) => feedAspectOf(`prov-${i}`)));
    expect(aspects).toEqual(new Set(Object.keys(FEED_ASPECTS)));
  });
});

describe('distributeInColumns', () => {
  const ratio = (item: { ratio: number }) => item.ratio;

  it('place chaque élément dans la colonne la moins haute (à égalité, la plus à gauche)', () => {
    const items = [
      { id: 'a', ratio: 2 / 3 }, // haut : 1,5
      { id: 'b', ratio: 4 / 3 }, // haut : 0,75
      { id: 'c', ratio: 1 }, // va sous b (la colonne 2 est la moins haute)
      { id: 'd', ratio: 1 }, // colonnes à 1,5 et 1,75 : sous a
    ];
    const columns = distributeInColumns(items, 2, ratio);
    expect(columns.map((column) => column.map((item) => item.id))).toEqual([
      ['a', 'd'],
      ['b', 'c'],
    ]);
  });

  it('remplit d’abord la première rangée, de gauche à droite', () => {
    const items = ['a', 'b', 'c', 'd'].map((id) => ({ id, ratio: 1 }));
    const columns = distributeInColumns(items, 4, ratio);
    expect(columns.map((column) => column.map((item) => item.id))).toEqual([
      ['a'],
      ['b'],
      ['c'],
      ['d'],
    ]);
  });

  it('ne déplace pas les éléments déjà placés quand on en ajoute à la fin (page suivante)', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({
      id: `p${i}`,
      ratio: FEED_ASPECTS[feedAspectOf(`p${i}`)].ratio,
    }));
    const before = distributeInColumns(items.slice(0, 18), 4, ratio, 0.05);
    const after = distributeInColumns(items, 4, ratio, 0.05);
    before.forEach((column, index) => {
      expect(after[index]?.slice(0, column.length)).toEqual(column);
    });
  });

  it('garde des colonnes de hauteurs proches (pas de grand vide)', () => {
    const items = Array.from({ length: 40 }, (_, i) => ({
      id: `p${i}`,
      ratio: FEED_ASPECTS[feedAspectOf(`prov-${i}`)].ratio,
    }));
    const heights = distributeInColumns(items, 4, ratio).map((column) =>
      column.reduce((sum, item) => sum + 1 / item.ratio, 0),
    );
    // L'écart entre la plus haute et la plus basse ne dépasse pas une photo (au plus 1,5 : portrait allongé).
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1.5);
  });

  it('accepte une liste vide et au moins une colonne', () => {
    expect(distributeInColumns([], 3, ratio)).toEqual([[], [], []]);
    expect(distributeInColumns([{ ratio: 1 }], 0, ratio)).toEqual([[{ ratio: 1 }]]);
  });
});

describe('feedColumnsFor', () => {
  it.each([
    [375, 2],
    [768, 3],
    [1024, 3],
    [1280, 4],
    [1440, 4],
    [1800, 5],
    [1920, 5],
  ])('%i px → %i colonnes', (width, columns) => {
    expect(feedColumnsFor(width)).toBe(columns);
  });
});
