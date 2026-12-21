import {
  PANEL_DRAFT_KEYS,
  PROVIDER_SORT_LABELS,
  type Category,
  type CulturalOrigin,
  type ProviderSearchFilters,
  type ProviderSort,
} from '@afro/common';
import { formatDayMonth } from '@/lib/dates';
import { budgetLabel, ratingLabel } from './activeFilters';
import { eventTypeName } from './eventTypes';
import { languageName } from './languages';

/*
 * Le panneau des filtres du site sur TÉLÉPHONE (bottom sheet), calqué sur celui de l'app.
 * Le brouillon (copier, appliquer, effacer) vient de `@afro/common` (le même que l'app).
 */

/**
 * Les filtres du panneau : ceux de l'app, plus les invités. Sur l'app, les invités se règlent
 * dans la pilule de recherche ; sur le site téléphone, la recherche plein écran ne les propose
 * pas : sans cette section, on ne pourrait plus les régler sur téléphone.
 * Plus les sous-catégories, les langues (filtres enrichis, PR 2), la zone de déplacement (PR 3) et
 * le type d'événement (PR 4),
 * pas encore dans l'app.
 */
export const SHEET_DRAFT_KEYS = [
  ...PANEL_DRAFT_KEYS,
  'guests',
  'subcategories',
  'languages',
  'travelTo',
  'eventTypes',
] as const;
type SheetDraftKey = (typeof SHEET_DRAFT_KEYS)[number];
export type SheetDraft = Pick<ProviderSearchFilters, SheetDraftKey>;

/** Mêmes mots que l'app (`fr.search.sort`), écrits une seule fois dans `@afro/common`. */
export const SORT_LABELS: Record<ProviderSort, string> = PROVIDER_SORT_LABELS;

export type SheetSectionKey =
  | 'category'
  | 'subcategories'
  | 'where'
  | 'date'
  | 'budget'
  | 'guests'
  | 'rating'
  | 'sort'
  | 'origins'
  | 'languages'
  | 'eventTypes';

/** Ce que chaque section résume à droite de son titre, et si elle a un filtre actif. */
export function sectionSummaries(
  draft: SheetDraft,
  { categories = [], origins = [] }: { categories?: Category[]; origins?: CulturalOrigin[] } = {},
): Record<SheetSectionKey, { value: string; active: boolean }> {
  const category = categories.find((c) => c.slug === draft.category);
  const originNames = (draft.origins ?? [])
    .map((slug) => origins.find((o) => o.slug === slug)?.name ?? slug)
    .join(', ');
  const subcategoryNames = (draft.subcategories ?? [])
    .map((slug) => categories.find((c) => c.slug === slug)?.name ?? slug)
    .join(', ');
  const languageNames = (draft.languages ?? []).map(languageName).join(', ');
  const eventTypeNames = (draft.eventTypes ?? []).map(eventTypeName).join(', ');
  const budget = budgetLabel(draft.budgetMin, draft.budgetMax);
  const sorted = !!draft.sort && draft.sort !== 'relevance';
  return {
    category: {
      value: draft.category ? (category?.name ?? draft.category) : 'Toutes',
      active: !!draft.category,
    },
    subcategories: { value: subcategoryNames || 'Toutes', active: !!subcategoryNames },
    where: {
      value: draft.city
        ? `${draft.city}${draft.travelTo ? ' + déplacements' : ''}`
        : draft.travelTo
          ? 'Autour du lieu'
          : 'Partout',
      active: !!draft.city || !!draft.travelTo,
    },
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
    languages: { value: languageNames || 'Toutes', active: !!languageNames },
    eventTypes: { value: eventTypeNames || 'Tous', active: !!eventTypeNames },
  };
}

/** Le texte du bouton du pied : « Afficher 12 prestataires » (en direct, d'après le brouillon). */
export function showResultsLabel(total: number | undefined): string {
  if (total === undefined) return 'Afficher les résultats';
  return `Afficher ${total} prestataire${total > 1 ? 's' : ''}`;
}
