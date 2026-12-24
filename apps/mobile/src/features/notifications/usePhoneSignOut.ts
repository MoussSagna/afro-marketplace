import { useApiClient, useServerSignOut } from '@afro/common';
import { useCallback } from 'react';
import { usePushTokenStore } from '@/stores/pushToken';

/** Au-delà, on ferme la session quand même : la déconnexion ne dépend pas du réseau. */
const MAX_WAIT = 3000;

/**
 * Ferme la session côté serveur, en retirant d'abord ce téléphone des notifications du compte
 * (après, il n'y a plus de session pour le faire). À appeler avant `signOut()` du store.
 */
export function usePhoneSignOut(): () => Promise<void> {
  const api = useApiClient();
  const serverSignOut = useServerSignOut();
  return useCallback(async () => {
    const { token, setToken } = usePushTokenStore.getState();
    if (token) {
      setToken(null);
      await Promise.race([
        api.unregisterPushDevice(token).catch(() => undefined),
        new Promise((resolve) => setTimeout(resolve, MAX_WAIT)),
      ]);
    }
    await serverSignOut();
  }, [api, serverSignOut]);
}
