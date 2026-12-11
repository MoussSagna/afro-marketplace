import {
  PANEL_DRAFT_KEYS,
  PROVIDER_SORT_LABELS,
  type Category,
  type CulturalOrigin,
  type ProviderSearchFilters,
  type ProviderSort,
} from '@afro/common';
import { budgetLabel, ratingLabel } from './activeFilters';
import { formatDayMonth } from './compactSummary';

/*
 * Le panneau des filtres du site sur TÉLÉPHONE (bottom sheet), calqué sur celui de l'app.
 * Le brouillon (copier, appliquer, effacer) vient de `@afro/common` (le même que l'app).
 */

/**
 * Les filtres du panneau : ceux de l'app, plus les invités. Sur l'app, les invités se règlent
 * dans la pilule de recherche ; sur le site téléphone, la recherche plein écran ne les propose
 * pas : sans cette section, on ne pourrait plus les régler sur téléphone.
 */
export const SHEET_DRAFT_KEYS = [...PANEL_DRAFT_KEYS, 'guests'] as const;
export type SheetDraftKey = (typeof SHEET_DRAFT_KEYS)[number];
export type SheetDraft = Pick<ProviderSearchFilters, SheetDraftKey>;

/** Mêmes mots que l'app (`fr.search.sort`), écrits une seule fois dans `@afro/common`. */
export const SORT_LABELS: Record<ProviderSort, string> = PROVIDER_SORT_LABELS;

export type SheetSectionKey =
  'category' | 'where' | 'date' | 'budget' | 'guests' | 'rating' | 'sort' | 'origins';

/** Ce que chaque section résume à droite de son titre, et si elle a un filtre actif. */
export function sectionSummaries(
  draft: SheetDraft,
  { categories = [], origins = [] }: { categories?: Category[]; origins?: CulturalOrigin[] } = {},
): Record<SheetSectionKey, { value: string; active: boolean }> {
  const category = categories.find((c) => c.slug === draft.category);
  const originNames = (draft.origins ?? [])
    .map((slug) => origins.find((o) => o.slug === slug)?.name ?? slug)
    .join(', ');
  const budget = budgetLabel(draft.budgetMin, draft.budgetMax);
  const sorted = !!draft.sort && draft.sort !== 'relevance';
  return {
    category: {
      value: draft.category ? (category?.name ?? draft.category) : 'Toutes',
      active: !!draft.category,
    },
    where: { value: draft.city || 'Partout', active: !!draft.city },
    date: { value: draft.date ? formatDayMonth(draft.date) : 'Peu importe', active: !!draft.date },
    budget: { value: budget ?? 'Tous les prix', active: !!budget },
    guests: {
      value: draft.guests ? `${draft.guests} invité${draft.guests > 1 ? 's' : ''}` : 'Peu importe',
      active: !!draft.guests,
    },
    rating: {
      value: draft.minRating === undefined ? 'Toutes les notes' : ratingLabel(draft.minRating),
      active: draft.minRating !== undefined,
    },
    sort: { value: SORT_LABELS[draft.sort ?? 'relevance'], active: sorted },
    origins: { value: originNames || 'Toutes', active: !!originNames },
  };
}

/** Le texte du bouton du pied : « Afficher 12 prestataires » (en direct, d'après le brouillon). */
export function showResultsLabel(total: number | undefined): string {
  if (total === undefined) return 'Afficher les résultats';
  return `Afficher ${total} prestataire${total > 1 ? 's' : ''}`;
}
