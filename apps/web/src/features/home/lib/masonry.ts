/**
 * Les formats des photos du feed, en largeur / hauteur (comme `aspect-ratio` en CSS).
 * Plus de portraits que de paysages : c'est ce qui donne le rythme « Pinterest ».
 */
export const FEED_ASPECTS = {
  portrait: { css: '3 / 4', ratio: 3 / 4 },
  tall: { css: '2 / 3', ratio: 2 / 3 },
  square: { css: '1 / 1', ratio: 1 },
  landscape: { css: '4 / 3', ratio: 4 / 3 },
} as const;

export type FeedAspect = keyof typeof FEED_ASPECTS;

/** Le tirage des formats : 3 portraits, 2 portraits allongés, 2 carrés, 2 paysages sur 9. */
const ASPECT_CYCLE: FeedAspect[] = [
  'portrait',
  'square',
  'tall',
  'landscape',
  'portrait',
  'tall',
  'square',
  'portrait',
  'landscape',
];

/**
 * Le format d'une photo, déduit de son identifiant : toujours le même pour un prestataire donné
 * (la carte garde sa forme d'un filtre à l'autre et d'une visite à l'autre), sans rien stocker.
 */
export function feedAspectOf(id: string): FeedAspect {
  // Petit hachage (djb2) : une suite de caractères → un entier stable.
  let hash = 5381;
  for (let i = 0; i < id.length; i++) hash = ((hash << 5) + hash + id.charCodeAt(i)) | 0;
  return ASPECT_CYCLE[Math.abs(hash) % ASPECT_CYCLE.length] ?? 'portrait';
}

/**
 * La répartition en colonnes du masonry : chaque élément va dans la colonne **la moins haute**
 * (à égalité, la plus à gauche). Comme toutes les colonnes ont la même largeur, la hauteur d'une photo
 * vaut 1 / ratio : on calcule tout sans mesurer le DOM, donc sans saut de mise en page.
 *
 * L'ordre de lecture reste celui de la liste (de gauche à droite, puis vers le bas), et ajouter des
 * éléments à la fin (page suivante) ne déplace jamais ceux déjà placés.
 * `gap` est l'espace vertical entre deux photos, en fraction de la largeur d'une colonne.
 */
export function distributeInColumns<T>(
  items: readonly T[],
  columnCount: number,
  ratioOf: (item: T) => number,
  gap = 0,
): T[][] {
  const count = Math.max(1, Math.floor(columnCount));
  const columns: T[][] = Array.from({ length: count }, () => []);
  const heights: number[] = Array.from({ length: count }, () => 0);
  for (const item of items) {
    let shortest = 0;
    for (let c = 1; c < count; c++) {
      if ((heights[c] ?? 0) < (heights[shortest] ?? 0) - 1e-9) shortest = c;
    }
    columns[shortest]?.push(item);
    heights[shortest] = (heights[shortest] ?? 0) + 1 / ratioOf(item) + gap;
  }
  return columns;
}

/**
 * Le nombre de colonnes selon la largeur de l'écran (en px).
 * 2 sur téléphone, 3 sur tablette (dès 768 px), 4 sur ordinateur (dès 1280 px), 5 sur grand écran (dès 1800 px).
 */
export const FEED_BREAKPOINTS = [
  { minWidth: 1800, columns: 5 },
  { minWidth: 1280, columns: 4 },
  { minWidth: 768, columns: 3 },
  { minWidth: 0, columns: 2 },
] as const;

export function feedColumnsFor(width: number): number {
  return FEED_BREAKPOINTS.find((breakpoint) => width >= breakpoint.minWidth)?.columns ?? 2;
}
