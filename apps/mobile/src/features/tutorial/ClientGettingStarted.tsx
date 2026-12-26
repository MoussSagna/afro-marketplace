import { useClientGettingStarted, useQuoteRequests } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useFavoritesStore } from '@/stores/favorites';
import { GettingStartedCard } from './GettingStartedCard';
import { hideGettingStarted } from './gettingStarted';

/** La carte « Premiers pas » du client, montée seulement pour un compte neuf (`user.gettingStartedPending`). */
export function ClientGettingStarted() {
  const { t } = useTranslation();
  const requests = useQuoteRequests('client');
  const card = useClientGettingStarted({
    pending: true,
    hide: hideGettingStarted,
    requestCount: requests.data?.length,
    hasFavorite: useFavoritesStore((s) => s.ids.length > 0),
  });
  // Sans les demandes, on ne sait pas ce qui est fait : pas de carte plutôt qu'un chargement sans fin.
  if (!card.visible || requests.isError) return null;
  return (
    <GettingStartedCard
      title={t('gettingStarted.clientTitle')}
      steps={card.steps}
      onDismiss={card.dismiss}
    />
  );
}
