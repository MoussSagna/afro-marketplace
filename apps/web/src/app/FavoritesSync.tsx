import { useFavoritesSync } from '@afro/common';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';

// Lus hors rendu, au moment de la fusion : des fonctions stables (définies une seule fois).
const getIds = () => useFavoritesStore.getState().ids;
const setIds = (ids: string[]) => useFavoritesStore.getState().setIds(ids);

/**
 * Relie les favoris gardés sur l'appareil au compte connecté (S10b, voir useFavoritesSync).
 * N'affiche rien : il est monté une fois dans AppProviders.
 */
export function FavoritesSync() {
  const userId = useSessionStore((s) => s.user?.id ?? null);
  const ids = useFavoritesStore((s) => s.ids);
  useFavoritesSync({ userId, ids, getIds, setIds });
  return null;
}
