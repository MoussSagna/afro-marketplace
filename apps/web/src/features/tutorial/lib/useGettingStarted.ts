import {
  ApiError,
  useDismissGettingStarted,
  useEvents,
  useMyProviderProfile,
  useMyUnavailabilities,
} from '@afro/common';
import { useCallback, useEffect } from 'react';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';
import { clientSteps, providerSteps, type GettingStartedStep } from './gettingStarted';

/** Tous les jours bloqués, même passés : l'étape reste cochée une fois le jour venu. */
const ALL_DATES = { from: '2000-01-01', to: '9999-12-31' };

interface GettingStarted {
  /** La carte prend la place des chiffres (client) ou du bandeau (prestataire). */
  visible: boolean;
  /** `undefined` pendant le chargement. */
  steps: GettingStartedStep[] | undefined;
  dismiss: () => void;
}

const usePending = () => useSessionStore((state) => state.user?.gettingStartedPending === true);

/** `steps` : `undefined` pendant le chargement, `null` quand il n'y a rien à montrer. */
function useCard(steps: GettingStartedStep[] | null | undefined): GettingStarted {
  const pending = usePending();
  const { mutate } = useDismissGettingStarted();

  // La carte disparaît tout de suite, sans attendre le serveur.
  const dismiss = useCallback(() => {
    const { user, setUser } = useSessionStore.getState();
    if (user) setUser({ ...user, gettingStartedPending: false });
    mutate();
  }, [mutate]);

  // Tout est fait : elle ne revient plus, même si un favori est retiré plus tard.
  const finished = pending && !!steps && steps.every((step) => step.done);
  useEffect(() => {
    if (finished) dismiss();
  }, [finished, dismiss]);

  return { visible: pending && steps !== null && !finished, steps: steps ?? undefined, dismiss };
}

/** La carte du client. `requestCount` : ses demandes, déjà chargées par la page. */
export function useClientGettingStarted(requestCount: number | undefined): GettingStarted {
  const pending = usePending();
  const events = useEvents({ enabled: pending });
  const hasFavorite = useFavoritesStore((state) => state.ids.length > 0);

  function steps() {
    if (events.isError) return null;
    if (!events.data || requestCount === undefined) return undefined;
    return clientSteps({
      hasEvent: events.data.length > 0,
      hasFavorite,
      hasRequest: requestCount > 0,
    });
  }
  return useCard(steps());
}

/** La carte du prestataire. */
export function useProviderGettingStarted(): GettingStarted {
  const pending = usePending();
  const profile = useMyProviderProfile({ enabled: pending });
  const blocked = useMyUnavailabilities(ALL_DATES, { enabled: pending && profile.isSuccess });

  function steps() {
    if (profile.error instanceof ApiError && profile.error.status === 404) {
      return providerSteps({ status: undefined, hasBlockedDate: false });
    }
    if (profile.isError || blocked.isError) return null;
    if (!profile.data || !blocked.data) return undefined;
    return providerSteps({
      status: profile.data.profile.status,
      hasBlockedDate: blocked.data.some((day) => day.reason === 'manual'),
    });
  }
  return useCard(steps());
}
