import { describe, expect, it } from 'vitest';
import { seedCategories } from '../mocks/seed/catalogue';
import { groupsToFind, ringGeometry } from './eventPlanning';

describe('ringGeometry : le dessin de la jauge du budget', () => {
  // size 160, trait 14 : rayon 73, circonférence 2π × 73.
  const circumference = 2 * Math.PI * 73;

  it('centre, rayon (le trait tient dans le carré) et circonférence', () => {
    expect(ringGeometry(0, 160, 14)).toMatchObject({ center: 80, radius: 73 });
    expect(ringGeometry(0, 160, 14).circumference).toBeCloseTo(circumference);
  });

  it('0 % : rien de rempli (offset = circonférence)', () => {
    expect(ringGeometry(0, 160, 14).dashOffset).toBeCloseTo(circumference);
  });

  it('50 % : la moitié', () => {
    expect(ringGeometry(50, 160, 14).dashOffset).toBeCloseTo(circumference / 2);
  });

  it('100 % : anneau plein (offset 0)', () => {
    expect(ringGeometry(100, 160, 14).dashOffset).toBeCloseTo(0);
  });

  it('150 % (dépassement) : bloqué à 100, pas de deuxième tour', () => {
    expect(ringGeometry(150, 160, 14)).toEqual(ringGeometry(100, 160, 14));
  });

  it('sans budget (null) ou négatif : anneau vide', () => {
    expect(ringGeometry(null, 160, 14).dashOffset).toBeCloseTo(circumference);
    expect(ringGeometry(-10, 160, 14).dashOffset).toBeCloseTo(circumference);
  });
});

describe('groupsToFind : « À trouver » d’après les prestations souhaitées', () => {
  const names = (groups: { name: string }[]) => groups.map((g) => g.name);

  it('les familles souhaitées sans prestataire, dans l’ordre du catalogue', () => {
    const found = groupsToFind(
      ['cat-media', 'cat-food', 'cat-fashion'],
      // Un traiteur (sous-catégorie de « Traiteur & boissons ») est déjà dans l'événement.
      [['cat-caterer']],
      seedCategories,
    );
    expect(names(found)).toEqual(['Mode & tenues', 'Photo & vidéo']);
  });

  it('rien de souhaité, ou tout trouvé : liste vide', () => {
    expect(groupsToFind([], [], seedCategories)).toEqual([]);
    expect(groupsToFind(['cat-food'], [['cat-pastry']], seedCategories)).toEqual([]);
  });

  it('un identifiant inconnu du catalogue est ignoré', () => {
    expect(groupsToFind(['inconnu'], [], seedCategories)).toEqual([]);
  });
});
