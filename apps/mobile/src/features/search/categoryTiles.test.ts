import { createMockDb } from '@afro/common/mocks';
import { mainCategories } from '@/lib/categories';
import { sortForTiles, splitLabel, tileArt, tileColumns } from './categoryTiles';

const main = mainCategories(createMockDb().data.categories);

describe('Les tuiles des catégories', () => {
  it('garde toutes les catégories, dans l’ordre de la maquette', () => {
    expect(sortForTiles(main).map((c) => c.slug)).toEqual([
      'organisation-lieux',
      'traiteur-boissons',
      'mode-tenues',
      'musique-animation',
      'beaute-soins',
      'photo-video',
      'deco-location',
      'services-evenementiels',
    ]);
  });

  it('met une catégorie inconnue à la fin, sans illustration', () => {
    const extra = { ...main[0]!, id: 'cat-new', slug: 'nouvelle' };
    expect(sortForTiles([extra, ...main]).at(-1)).toBe(extra);
    expect(tileArt('nouvelle')).toBeUndefined();
  });

  it.each([
    ['Traiteur & boissons', 'Traiteur\n& boissons'],
    ['Autres prestations', 'Autres\nprestations'],
    ['Music & entertainment', 'Music &\nentertainment'],
    ['Photo', 'Photo'],
  ])('coupe « %s » en deux lignes au plus', (label, expected) => {
    expect(splitLabel(label)).toBe(expected);
  });

  it.each([
    [360, 1, 4],
    [390, 1, 4],
    [430, 1, 4],
    [320, 1, 2], // écran très étroit
    [390, 1.3, 2], // texte agrandi
  ])('écran de %i px, texte × %f : %i colonnes', (width, fontScale, columns) => {
    expect(tileColumns(width, fontScale)).toBe(columns);
  });
});
