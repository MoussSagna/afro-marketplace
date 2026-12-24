import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { CountPill } from '@/components/CountPill';
import {
  PROVIDER_CONVERSATION_FILTERS,
  type ConversationFilter,
  type ProviderConversationFilter,
} from '../conversationList';

const LABELS = {
  all: 'messages.filterAll',
  unread: 'messages.filterUnread',
  requests: 'messages.filterRequests',
  quotes: 'messages.filterQuotes',
  bookings: 'messages.filterBookings',
  archived: 'messages.selection.filterArchived',
} as const;

/** Les pastilles du prestataire : « Demandes » (à traiter) et « Non lus » montrent leur nombre. */
export function ProMessagesFilters({
  value,
  onChange,
  counts,
}: {
  value: ConversationFilter;
  onChange(filter: ProviderConversationFilter): void;
  counts: Record<ConversationFilter, number>;
}) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={t('messages.filters')}
      className="grow-0"
      contentContainerClassName="gap-2 px-5 pb-2 pt-3"
      keyboardShouldPersistTaps="handled"
    >
      {PROVIDER_CONVERSATION_FILTERS.map((filter) => {
        const name = t(LABELS[filter]);
        const count = filter === 'unread' || filter === 'requests' ? counts[filter] : 0;
        return (
          <CountPill
            key={filter}
            name={name}
            count={count}
            label={count > 0 ? t('messages.filterCount', { name, count }) : name}
            highlight
            selected={value === filter}
            onPress={() => onChange(filter)}
          />
        );
      })}
    </ScrollView>
  );
}
