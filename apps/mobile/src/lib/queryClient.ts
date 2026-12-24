import { QueryClient } from '@tanstack/react-query';

/**
 * Le cache des données serveur (mêmes réglages que le site).
 * Hors ligne (voir network.ts) :
 * - lire attend le réseau, et ce qui est déjà chargé reste affiché ; sauf avec les données de démo
 *   (`localData`), qui sont dans le téléphone ;
 * - écrire (envoyer, accepter…) échoue tout de suite, avec le message d'erreur de l'écran. Sinon l'action
 *   attendrait en silence et partirait plus tard, quand la personne n'y pense plus.
 */
export function createQueryClient({ localData = false } = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry: 1, networkMode: localData ? 'always' : 'online' },
      mutations: { networkMode: 'always' },
    },
  });
}
