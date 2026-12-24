import type { ProviderSearchFilters } from '../types';

/*
 * Le BROUILLON du panneau des filtres (app mobile et site sur téléphone).
 *
 * On ouvre le panneau : on copie les filtres en cours dans un brouillon. On règle, on efface… rien
 * ne touche à la recherche. Seul le bouton « Afficher N prestataires » applique le brouillon.
 * Fermer le panneau (croix, fond, glissement) jette le brouillon.
 */

/** Les filtres réglés dans le panneau de l'app (le texte et les invités restent dans la pilule). */
export const PANEL_DRAFT_KEYS = [
  'category',
  'subcategories',
  'eventTypes',
  'city',
  'travelTo',
  'date',
  'budgetMin',
  'budgetMax',
  'minRating',
  'origins',
  'languages',
  'sort',
  'verifiedOnly',
] as const satisfies readonly (keyof ProviderSearchFilters)[];

export type PanelDraftKey = (typeof PANEL_DRAFT_KEYS)[number];
export type FiltersDraft = Pick<ProviderSearchFilters, PanelDraftKey>;

/** Le brouillon de départ : une COPIE des filtres du panneau (`keys`), rien d'autre. */
export function draftFrom<K extends keyof ProviderSearchFilters>(
  filters: ProviderSearchFilters,
  keys: readonly K[],
): Pick<ProviderSearchFilters, K> {
  const draft: Partial<ProviderSearchFilters> = {};
  for (const key of keys) {
    if (filters[key] !== undefined) Object.assign(draft, { [key]: filters[key] });
  }
  return draft as Pick<ProviderSearchFilters, K>;
}

/**
 * Ce que le bouton du pied envoie à la recherche : chaque filtre du panneau, présent ou remis à
 * `undefined` (un filtre retiré ou effacé dans le panneau doit disparaître de la recherche).
 */
export function draftChanges<K extends keyof ProviderSearchFilters>(
  draft: Pick<ProviderSearchFilters, K>,
  keys: readonly K[],
): Partial<ProviderSearchFilters> {
  return Object.fromEntries(keys.map((key) => [key, draft[key]])) as Partial<ProviderSearchFilters>;
}

/** La recherche telle qu'elle serait avec le brouillon (pour compter les résultats en direct). */
export function applyDraft<K extends keyof ProviderSearchFilters>(
  filters: ProviderSearchFilters,
  draft: Pick<ProviderSearchFilters, K>,
  keys: readonly K[],
): ProviderSearchFilters {
  return { ...filters, ...draftChanges(draft, keys), page: undefined };
}
