import { ApiError, useApiClient, useStartProviderOnboarding } from '@afro/common';
import { useEffect, useRef } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionStore } from '@/stores/session';

/**
 * V2-1a : un compte prestataire qui n'a pas encore de profil (il vient de s'inscrire) arrive ici
 * depuis /pro/onboarding. On crée son brouillon tout seul, une seule fois : la page d'onboarding
 * s'affiche dès que le profil existe (la requête « mon profil » est rechargée par le hook).
 * Avant les comptes séparés, ce bouton était sur « Devenir prestataire ».
 */
export function StartOnboarding() {
  const start = useStartProviderOnboarding();
  const api = useApiClient();
  const setUser = useSessionStore((state) => state.setUser);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start.mutate(undefined, {
      // Le compte change (providerProfileId) : on recharge l'utilisateur de la session.
      onSuccess: () => void api.getMe().then(setUser),
    });
  }, [start, api, setUser]);

  if (start.isError) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 p-4 text-destructive">
        {start.error instanceof ApiError
          ? start.error.message
          : 'La création du profil a échoué, recharge la page.'}
      </p>
    );
  }
  return <Skeleton className="h-96 rounded-xl" role="status" aria-label="Création du profil" />;
}
