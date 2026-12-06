import { useCategories, useInfiniteProviderSearch, type ProviderCard } from '@afro/common';
import { useMemo, useState } from 'react';
import { feedFilterFromParam, matchesFeedFilter, type FeedFilterId } from './feedFilters';

/** Prestataires chargés à chaque page du feed (le défilement infini demande la suite). */
export const FEED_PAGE_SIZE = 24;

/**
 * Les contenus du feed pour le filtre choisi, avec **la recherche existante** (`useInfiniteProviderSearch`) :
 * mêmes données, même cache que la page de résultats. Les pages déjà chargées restent en mémoire
 * (revenir sur « Tout » ne recharge rien).
 *
 * Pendant le chargement d'un nouveau filtre, TanStack Query garde les résultats précédents
 * (`isPlaceholderData`). On renvoie alors l'**ancien** filtre dans `shownFilterId`, avec `pending` :
 * la grille affichée ne change pas de clé, elle s'estompe ; quand les nouveaux résultats arrivent,
 * `shownFilterId` change et le feed joue sa transition (sortie, puis entrée des nouvelles cartes).
 */
export function useHomeFeed(filterId: FeedFilterId) {
  const filter = feedFilterFromParam(filterId);
  const search = useInfiniteProviderSearch({ ...filter.search, pageSize: FEED_PAGE_SIZE });
  const categories = useCategories();

  // Le dernier filtre dont les résultats sont arrivés (mis à jour pendant le rendu : pas d'image en trop).
  const [settledId, setSettledId] = useState<FeedFilterId>(filterId);
  const pending = search.isPlaceholderData;
  if (!pending && search.data && settledId !== filterId) setSettledId(filterId);
  const shownFilterId = pending ? settledId : filterId;

  const pages = search.data?.pages;
  const categoryList = categories.data;
  const items = useMemo<ProviderCard[]>(() => {
    const all = pages?.flatMap((page) => page.items) ?? [];
    // « Autres prestations » a besoin des catégories pour trier ; en attendant, rien plutôt que tout.
    if (shownFilterId === 'autres' && !categoryList) return [];
    return all.filter((provider) => matchesFeedFilter(provider, shownFilterId, categoryList ?? []));
  }, [pages, categoryList, shownFilterId]);

  const categoryNames = useMemo(
    () => new Map((categoryList ?? []).map((category) => [category.id, category.name])),
    [categoryList],
  );

  return {
    items,
    shownFilterId,
    pending,
    categoryNames,
    isLoading: search.isPending || (shownFilterId === 'autres' && categories.isPending),
    isError: search.isError,
    refetch: search.refetch,
    hasNextPage: search.hasNextPage,
    isFetchingNextPage: search.isFetchingNextPage,
    fetchNextPage: search.fetchNextPage,
  };
}
