import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { captureError } from './errorMonitoring';

export function createQueryClient() {
  return new QueryClient({
    // TanStack Query attrape les erreurs de l'API pour que les écrans les affichent : sans ces deux lignes,
    // une panne du serveur n'arriverait jamais au suivi des erreurs.
    queryCache: new QueryCache({ onError: captureError }),
    mutationCache: new MutationCache({ onError: captureError }),
    defaultOptions: {
      queries: { staleTime: 30_000, retry: 1 },
    },
  });
}
