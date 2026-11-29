import type { Category } from '@afro/common';
import beauteSoins from '../../../assets/images/categories/illustrations/beaute-soins.webp';
import decoLocation from '../../../assets/images/categories/illustrations/deco-location.webp';
import modeTenues from '../../../assets/images/categories/illustrations/mode-tenues.webp';
import musiqueAnimation from '../../../assets/images/categories/illustrations/musique-animation.webp';
import organisationLieux from '../../../assets/images/categories/illustrations/organisation-lieux.webp';
import photoVideo from '../../../assets/images/categories/illustrations/photo-video.webp';
import traiteurBoissons from '../../../assets/images/categories/illustrations/traiteur-boissons.webp';

/** L'image d'une tuile : une illustration détourée, ou les trois points des « Autres prestations ». */
export type TileArt = number | 'dots';

/**
 * Les tuiles de « Explore nos catégories » : ordre de la maquette et illustration de chacune. Clé = slug.
 * Les catégories elles-mêmes (id, nom, filtre) viennent toujours de l'API : ce tableau ne fait que les habiller.
 * Toutes les images ont le même cadre (424 × 316) pour garder entre elles les proportions de la maquette.
 */
const TILE_ART: [slug: string, art: TileArt][] = [
  ['organisation-lieux', organisationLieux],
  ['traiteur-boissons', traiteurBoissons],
  ['mode-tenues', modeTenues],
  ['musique-animation', musiqueAnimation],
  ['beaute-soins', beauteSoins],
  ['photo-video', photoVideo],
  ['deco-location', decoLocation],
  ['services-evenementiels', 'dots'],
];

/** Largeur / hauteur du cadre des illustrations. */
export const ART_RATIO = 424 / 316;

/** L'illustration d'une catégorie ; rien si elle n'en a pas (catégorie ajoutée plus tard). */
export function tileArt(slug: string): TileArt | undefined {
  return TILE_ART.find(([s]) => s === slug)?.[1];
}

/** Les catégories dans l'ordre de la maquette ; celles qu'elle ne connaît pas vont à la fin, dans leur ordre. */
export function sortForTiles(categories: readonly Category[]): Category[] {
  const rank = ({ slug }: Category) => {
    const index = TILE_ART.findIndex(([s]) => s === slug);
    return index === -1 ? TILE_ART.length : index;
  };
  return [...categories].sort((a, b) => rank(a) - rank(b));
}

/** Au-delà, « & … » ne tient plus sur une ligne de tuile : le « & » reste au bout de la première. */
const LINE_MAX = 13;

/**
 * Coupe un nom en deux lignes comme la maquette : « Traiteur / & boissons », « Autres / prestations ».
 * Un nom d'un seul mot reste sur une ligne.
 */
export function splitLabel(label: string): string {
  const [start, end] = label.split(' & ');
  if (end !== undefined) {
    return `& ${end}`.length > LINE_MAX ? `${start} &\n${end}` : `${start}\n& ${end}`;
  }
  return label.replace(' ', '\n');
}

/** Taille des noms (px) et place qu'il faut au plus long (« Organisation », « entertainment ») à cette taille. */
export const LABEL_SIZE = 11;
const LABEL_MIN_WIDTH = 73;
/** Marges de l'écran (2 × 20) et écart entre deux tuiles. */
const SCREEN_MARGINS = 40;
export const TILE_GAP = 8;

/**
 * 4 colonnes, tant que le plus long nom tient entier dans une tuile ; sinon (écran très étroit, ou texte
 * agrandi dans les réglages du téléphone) 2 colonnes. Aucun nom n'est donc tronqué.
 */
export function tileColumns(screenWidth: number, fontScale: number): 2 | 4 {
  const tile = (screenWidth - SCREEN_MARGINS - 3 * TILE_GAP) / 4;
  return tile >= LABEL_MIN_WIDTH * fontScale ? 4 : 2;
}
