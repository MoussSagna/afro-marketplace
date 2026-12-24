import { useQuoteRequests, type QuoteRequestDetails } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Avatar, Card, Text } from '@/components/ui';
import { clientName } from '../clientName';

/** Le client : son prénom, son initiale et son historique avec ce prestataire. */
export function RequestClientCard({ client }: { client: QuoteRequestDetails['client'] }) {
  const { t } = useTranslation();
  const requests = useQuoteRequests('provider').data ?? [];
  const mine = requests.filter((summary) => summary.client.id === client.id);
  const booked = mine.filter(({ request }) => request.status === 'accepted').length;
  const name = clientName(client);
  const history =
    mine.length > 0
      ? `${t('proRequests.history', { count: mine.length })} · ${t('proRequests.booked', { count: booked })}`
      : undefined;
  return (
    <Card
      accessible
      accessibilityLabel={[`${t('proRequests.client')} : ${name}`, history]
        .filter(Boolean)
        .join(', ')}
      className="flex-row items-center gap-3.5 p-4"
    >
      <Avatar name={name} uri={client.avatarUrl} />
      <View className="min-w-0 flex-1">
        <Text weight="bold">{name}</Text>
        {history ? (
          <Text size="sm" tone="muted">
            {history}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}
