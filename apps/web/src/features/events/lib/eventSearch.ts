import { paramsFromFilters, type PlannedEvent } from '@afro/common';

/**
 * La recherche « pour un événement » : `/recherche?evenement=<id>&categorie=…&ville=…&date=…`.
 *
 * `evenement` n'est PAS un filtre de recherche (il ne change pas les résultats) : c'est un contexte.
 * Il est lu à part par `useEventSearchContext`, qui affiche le bandeau « Pour : … » et un bouton
 * « Ajouter » sur chaque carte. Les filtres, eux, passent par `paramsFromFilters`, comme partout.
 */
export const EVENT_SEARCH_PARAM = 'evenement';

/**
 * L'adresse de la recherche pour un événement : sa ville, sa date (seulement les prestataires
 * disponibles ce jour-là) et, si on la donne, une famille (`traiteur-boissons`…) ou une sous-catégorie
 * (`traiteurs`). `subcategories` : plusieurs sous-catégories de cette famille.
 */
export function eventSearchUrl(
  event: Pick<PlannedEvent, 'id' | 'city' | 'date'>,
  categorySlug?: string,
  subcategories?: string[],
): string {
  const params = new URLSearchParams({ [EVENT_SEARCH_PARAM]: event.id });
  const filters = paramsFromFilters({
    category: categorySlug || undefined,
    subcategories,
    city: event.city,
    date: event.date,
  });
  for (const [key, value] of filters) params.set(key, value);
  return `/recherche?${params}`;
}

/** L'adresse d'une page qui garde le contexte (`?evenement=`), par exemple la fiche d'un prestataire. */
export const withEventContext = (path: string, eventId: string | undefined) =>
  eventId ? `${path}?${new URLSearchParams({ [EVENT_SEARCH_PARAM]: eventId })}` : path;
