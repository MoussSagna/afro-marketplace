import { useCategories, useProviderSearch } from '@afro/common';
import { useFavoritesStore } from '@/stores/favorites';
import { favoritesView } from './favoritesView';

/** La recherche n'accepte pas plus de 50 identifiants à la fois (schéma `ids` de la recherche). */
const MAX_FAVORITES = 50;

/**
 * Les cartes des prestataires mis en favori. Les cœurs restent dans le store du navigateur
 * (`useFavoritesStore`) : la recherche, la fiche et cette page partagent le même état.
 * Les cartes viennent de la recherche existante (filtre `ids`, données MSW).
 */
export function useFavoriteProviders(selectedCategoryId: string | null) {
  const ids = useFavoritesStore((state) => state.ids);
  const categories = useCategories();
  // Triés pour la clé de cache. Un cœur retiré disparaît tout de suite (filtre sur le store),
  // sans attendre la nouvelle réponse (`keepPreviousData` garde les cartes déjà chargées).
  const queryIds = [...ids].slice(0, MAX_FAVORITES).sort();
  const cards = useProviderSearch(
    { ids: queryIds, pageSize: MAX_FAVORITES },
    { enabled: queryIds.length > 0 },
  );
  const view = favoritesView(ids, cards.data?.items, categories.data, selectedCategoryId);
  return { ...view, hasFavorites: ids.length > 0, cards, categories: categories.data };
}
