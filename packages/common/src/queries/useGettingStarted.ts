import { useCallback, useEffect } from 'react';
import { ApiError } from '../api';
import { clientSteps, providerSteps, type GettingStartedStep } from '../rules';
import { useDismissGettingStarted } from './useAuth';
import { useMyUnavailabilities } from './useBookings';
import { useEvents } from './useEvents';
import { useMyProviderProfile } from './useMyProvider';

/** Tous les jours bloqués, même passés : l'étape reste cochée une fois le jour venu. */
const ALL_DATES = { from: '2000-01-01', to: '9999-12-31' };

interface CardOptions {
  /** `user.gettingStartedPending` : un compte neuf qui n'a pas masqué la carte. */
  pending: boolean;
  /** Retient dans la session que la carte est partie. Une fonction stable (déclarée hors du composant). */
  hide: () => void;
}

export interface GettingStarted {
  /** La carte prend la place des chiffres (client, site) ou du bandeau (prestataire). */
  visible: boolean;
  /** `undefined` pendant le chargement. */
  steps: GettingStartedStep[] | undefined;
  dismiss: () => void;
}

/** `steps` : `undefined` pendant le chargement, `null` quand il n'y a rien à montrer. */
function useCard(
  steps: GettingStartedStep[] | null | undefined,
  { pending, hide }: CardOptions,
): GettingStarted {
  const { mutate } = useDismissGettingStarted();

  // La carte disparaît tout de suite, sans attendre le serveur.
  const dismiss = useCallback(() => {
    hide();
    mutate();
  }, [hide, mutate]);

  // Tout est fait : elle ne revient plus, même si un favori est retiré plus tard.
  const finished = pending && !!steps && steps.every((step) => step.done);
  useEffect(() => {
    if (finished) dismiss();
  }, [finished, dismiss]);

  return { visible: pending && steps !== null && !finished, steps: steps ?? undefined, dismiss };
}

/** La carte « Premiers pas » du client. */
export function useClientGettingStarted({
  requestCount,
  hasFavorite,
  ...options
}: CardOptions & {
  /** Le nombre de ses demandes ; `undefined` pendant leur chargement. */
  requestCount: number | undefined;
  hasFavorite: boolean;
}): GettingStarted {
  const events = useEvents({ enabled: options.pending });

  function steps() {
    if (events.isError) return null;
    if (!events.data || requestCount === undefined) return undefined;
    return clientSteps({
      hasEvent: events.data.length > 0,
      hasFavorite,
      hasRequest: requestCount > 0,
    });
  }
  return useCard(steps(), options);
}

/** La carte « Premiers pas » du prestataire. */
export function useProviderGettingStarted(options: CardOptions): GettingStarted {
  const { pending } = options;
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
  return useCard(steps(), options);
}
