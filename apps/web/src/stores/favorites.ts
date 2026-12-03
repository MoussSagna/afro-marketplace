import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface FavoritesState {
  /** Identifiants des prestataires mis en favori, du plus récent au plus ancien. */
  ids: string[];
  toggle(providerId: string): void;
  /** Remplace toute la liste (synchronisation avec le compte, useFavoritesSync). */
  setIds(ids: string[]): void;
  clear(): void;
}

/**
 * Les prestataires mis en favori (le cœur des cartes de résultats).
 *
 * Gardés dans le navigateur (localStorage) pour que le cœur réponde tout de suite, même sans compte.
 * Une fois connecté, `FavoritesSync` (app/) les relie au compte : fusion à la connexion,
 * chaque clic envoyé ensuite, liste vidée à la déconnexion (S10b).
 */
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (providerId) =>
        set(({ ids }) => ({
          ids: ids.includes(providerId)
            ? ids.filter((id) => id !== providerId)
            : [providerId, ...ids],
        })),
      setIds: (ids) => set({ ids }),
      clear: () => set({ ids: [] }),
    }),
    {
      name: 'afro-marketplace:favorites',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** Vrai si ce prestataire est en favori (le composant se met à jour quand ça change). */
export function useIsFavorite(providerId: string) {
  return useFavoritesStore((state) => state.ids.includes(providerId));
}
