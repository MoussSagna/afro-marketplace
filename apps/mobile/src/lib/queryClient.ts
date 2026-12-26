import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { captureError } from './errorMonitoring';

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
    // TanStack Query attrape les erreurs de l'API pour que les écrans les affichent : sans ces deux lignes,
    // une panne du serveur n'arriverait jamais au suivi des erreurs.
    queryCache: new QueryCache({ onError: captureError }),
    mutationCache: new MutationCache({ onError: captureError }),
    defaultOptions: {
      queries: { staleTime: 30_000, retry: 1, networkMode: localData ? 'always' : 'online' },
      mutations: { networkMode: 'always' },
    },
  });
}
