import type { Category, PlannedEventType } from '../types';

/**
 * Les prestations pré-cochées à l'étape « Prestations » du parcours, selon le type (maquette
 * « Créer un événement »). Rangées par SLUG de groupe, stable partout : les identifiants, eux,
 * diffèrent entre la démo (« cat-food ») et Supabase (UUID).
 */
const SUGGESTED_GROUP_SLUGS: Record<PlannedEventType, string[]> = {
  wedding: [
    'organisation-lieux',
    'traiteur-boissons',
    'musique-animation',
    'deco-location',
    'photo-video',
    'mode-tenues',
    'beaute-soins',
  ],
  party: ['organisation-lieux', 'traiteur-boissons', 'musique-animation', 'deco-location'],
  baptism: ['organisation-lieux', 'traiteur-boissons', 'deco-location', 'photo-video'],
  birthday: ['traiteur-boissons', 'musique-animation', 'deco-location'],
  conference: ['organisation-lieux', 'traiteur-boissons', 'services-evenementiels', 'photo-video'],
  other: ['organisation-lieux', 'traiteur-boissons'],
};

/**
 * Les groupes suggérés pour un type d'événement : leurs identifiants dans le catalogue donné (les
 * mêmes que `providerGroupId`), dans l'ordre du catalogue. Un groupe absent du catalogue est ignoré.
 */
export function suggestedGroups(type: PlannedEventType, categories: Category[]): string[] {
  const slugs = new Set(SUGGESTED_GROUP_SLUGS[type]);
  return categories
    .filter((c) => !c.parentId && slugs.has(c.slug))
    .sort((a, b) => a.order - b.order)
    .map((c) => c.id);
}

/** Les groupes du catalogue (les 8 familles : catégories sans parent), dans l'ordre. */
export function categoryGroups(categories: Category[]): Category[] {
  return categories.filter((c) => !c.parentId).sort((a, b) => a.order - b.order);
}

/** La famille (groupe) d'un prestataire : celle de sa première catégorie. */
export function providerGroupId(categoryIds: string[], categories: Category[]): string | undefined {
  const first = categories.find((c) => c.id === categoryIds[0]);
  return first ? (first.parentId ?? first.id) : undefined;
}

/**
 * « À trouver » (page « Mon événement ») : les prestations souhaitées (`desiredGroups`) qui n'ont encore
 * aucun prestataire dans l'événement, dans l'ordre du catalogue (site et app).
 */
export function groupsToFind(
  desiredGroups: string[],
  providerCategoryIds: string[][],
  categories: Category[],
): Category[] {
  const present = new Set(
    providerCategoryIds.flatMap((ids) => providerGroupId(ids, categories) ?? []),
  );
  const desired = new Set(desiredGroups);
  return categoryGroups(categories).filter((g) => desired.has(g.id) && !present.has(g.id));
}

/** Le dessin d'une jauge en anneau (`BudgetRing` du site, et plus tard de l'app avec react-native-svg). */
export interface RingGeometry {
  /** Centre du cercle (x = y), en px. */
  center: number;
  /** Rayon du cercle, au milieu du trait (le trait tient entièrement dans le carré `size`). */
  radius: number;
  /** Longueur du cercle : la valeur de `strokeDasharray`. */
  circumference: number;
  /** La partie NON remplie : la valeur de `strokeDashoffset` (0 = anneau plein). */
  dashOffset: number;
}

/**
 * La géométrie d'un anneau de progression : `percent` est bloqué entre 0 et 100 (un dépassement
 * remplit l'anneau, sans faire de deuxième tour) ; `null` (pas de budget) donne un anneau vide.
 */
export function ringGeometry(
  percent: number | null,
  size: number,
  strokeWidth: number,
): RingGeometry {
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = Math.min(Math.max(percent ?? 0, 0), 100) / 100;
  return { center, radius, circumference, dashOffset: circumference * (1 - filled) };
}
