import { useEffect, useRef } from 'react';
import { useApiClient } from './ApiClientContext';

interface FavoritesSyncOptions {
  /** Le compte connecté, ou null. */
  userId: string | null;
  /** Les favoris gardés sur l'appareil (le store du site ou de l'app). */
  ids: string[];
  /** Les favoris de l'appareil au moment de l'appel (lus dans le store, hors rendu). */
  getIds(): string[];
  setIds(ids: string[]): void;
}

/**
 * Relie les favoris de l'appareil au compte (S10b). Les cartes continuent d'utiliser le store
 * local (réponse immédiate au clic sur le cœur) ; ce hook, monté une fois près de la racine :
 *
 * 1. à la connexion, fusionne : les favoris ajoutés sans être connecté partent sur le compte,
 *    puis le store reçoit la liste du compte ;
 * 2. ensuite, envoie chaque ajout ou retrait au compte ;
 * 3. à la déconnexion, vide le store (le prochain compte sur cet appareil ne voit rien).
 *
 * Sans réseau, rien n'est perdu sur l'appareil : la fusion recommencera à la prochaine connexion.
 */
export function useFavoritesSync({ userId, ids, getIds, setIds }: FavoritesSyncOptions): void {
  const api = useApiClient();
  /** Ce que le compte contient (connu après la fusion) ; null tant qu'elle n'est pas faite. */
  const synced = useRef<Set<string> | null>(null);
  const previousUserId = useRef<string | null>(null);

  // 1 et 3 : connexion (fusion) et déconnexion (on vide).
  useEffect(() => {
    synced.current = null;
    if (!userId) {
      if (previousUserId.current) setIds([]);
      previousUserId.current = null;
      return;
    }
    previousUserId.current = userId;
    let cancelled = false;
    void (async () => {
      try {
        const remote = await api.listFavorites();
        const localOnly = getIds().filter((id) => !remote.includes(id));
        // Un prestataire qui n'est plus publié est refusé : il sort des favoris.
        const sent = await Promise.all(
          localOnly.map((id) =>
            api.addFavorite(id).then(
              () => id,
              () => null,
            ),
          ),
        );
        if (cancelled) return;
        const merged = [...sent.filter((id): id is string => id !== null), ...remote];
        synced.current = new Set(merged);
        setIds(merged);
      } catch {
        // Hors ligne ou session expirée : on garde les favoris de l'appareil tels quels.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, userId, getIds, setIds]);

  // 2 : chaque clic sur un cœur, une fois la fusion faite, part sur le compte.
  useEffect(() => {
    const known = synced.current;
    if (!userId || !known) return;
    for (const id of ids) {
      if (!known.has(id)) {
        known.add(id);
        void api.addFavorite(id).catch(() => undefined);
      }
    }
    for (const id of [...known]) {
      if (!ids.includes(id)) {
        known.delete(id);
        void api.removeFavorite(id).catch(() => undefined);
      }
    }
  }, [api, userId, ids]);
}
