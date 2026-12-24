import { daysToReply, type QuoteRequest } from '@afro/common';
import { Hourglass } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/** « Plus que 5 jours pour répondre » (demande en attente seulement) ; en rouge les deux derniers jours. */
export function RequestDeadline({ request, now }: { request: QuoteRequest; now: Date }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const days = daysToReply(request, now);
  if (days === null) return null;
  const urgent = days <= 2;
  return (
    <View
      className={cn(
        'flex-row items-center gap-2 rounded-2xl px-3.5 py-2.5',
        urgent ? 'bg-destructive/15' : 'bg-warning-muted',
      )}
    >
      <Hourglass size={16} color={urgent ? colors.destructive : colors.warning} />
      <Text
        size="sm"
        weight="bold"
        className={cn('flex-1', urgent ? 'text-destructive' : 'text-warning')}
      >
        {t('proRequests.replyIn', { count: days })}
      </Text>
    </View>
  );
}
