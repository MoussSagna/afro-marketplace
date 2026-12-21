import { filtersFromParams, paramsFromFilters } from '@afro/common';
import type { ProviderSearchFilters } from '@afro/common';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { EVENT_SEARCH_PARAM } from '@/features/events/lib/eventSearch';

/**
 * Les filtres de recherche, lus et écrits dans l'adresse de la page.
 * Changer un filtre revient à la page 1 (sauf si c'est la page qu'on change) ; changer de catégorie
 * retire les sous-catégories cochées (« Type de prestation »), changer de ville la zone de déplacement.
 * Le contexte « pour un événement » (`?evenement=`, voir `eventSearchUrl`) n'est pas un filtre : il est
 * gardé tel quel à chaque mise à jour, même « Effacer les filtres » (seule la croix du bandeau le retire).
 */
export function useSearchFilters(fixed: Partial<ProviderSearchFilters> = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const fromUrl = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const filters = useMemo(() => ({ ...fromUrl, ...fixed }), [fromUrl, fixed]);

  /** Ajoute le contexte « pour un événement » de l'adresse actuelle, s'il y en a un. */
  function keepEventContext(params: URLSearchParams) {
    const eventId = searchParams.get(EVENT_SEARCH_PARAM);
    if (!eventId) return params;
    const kept = new URLSearchParams({ [EVENT_SEARCH_PARAM]: eventId });
    for (const [key, value] of params) kept.set(key, value);
    return kept;
  }

  function update(changes: Partial<ProviderSearchFilters>) {
    const next = { ...fromUrl, ...changes };
    if (!('page' in changes)) next.page = undefined;
    // Autre prestation (barre de recherche, puce ✕) : les sous-catégories cochées n'ont plus de sens.
    if (
      'category' in changes &&
      !('subcategories' in changes) &&
      changes.category !== fromUrl.category
    ) {
      next.subcategories = undefined;
    }
    // Autre ville : la zone de déplacement était calculée pour l'ancienne.
    if ('city' in changes && !('travelTo' in changes) && changes.city !== fromUrl.city) {
      next.travelTo = undefined;
    }
    setSearchParams(keepEventContext(paramsFromFilters(next)));
    // Remonter en haut des résultats quand on change de page.
    if ('page' in changes) window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  function reset() {
    setSearchParams(keepEventContext(new URLSearchParams()));
  }

  return { filters, update, reset };
}
