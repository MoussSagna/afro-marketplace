import type { ProviderSearchFilters } from '@afro/common';

/** Le nombre de filtres actifs du panneau (la pastille sur le bouton Filtres). */
export function countPanelFilters(filters: ProviderSearchFilters): number {
  return [
    filters.subcategories?.length,
    filters.eventTypes?.length,
    filters.travelTo,
    filters.languages?.length,
    filters.sort && filters.sort !== 'relevance',
    // Le budget compte pour UN filtre, avec une ou deux bornes.
    filters.budgetMin || filters.budgetMax,
    filters.minRating,
    filters.origins?.length,
    filters.verifiedOnly,
  ].filter(Boolean).length;
}
