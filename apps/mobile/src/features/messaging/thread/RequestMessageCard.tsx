import type { QuoteRequest } from '@afro/common';
import { ChevronRight, FileText } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetLabel } from '../../requests/useBudgetLabel';

/** Sous le premier message du client : ce qu'il demande (type, invités, budget). Ouvre la demande. */
export function RequestMessageCard({
  request,
  onPress,
}: {
  request: QuoteRequest;
  onPress(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const budget = useBudgetLabel()(request);
  const title = t('messages.requestReceived');
  const details = [
    t(`eventTypes.${request.eventType}`),
    request.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
    budget,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${details}`}
      accessibilityHint={t('messages.seeRequest')}
      onPress={onPress}
      className="active:opacity-80"
    >
      <Card className="flex-row items-center gap-3 rounded-2xl p-3">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-warning-muted">
          <FileText size={20} color={colors.warning} />
        </View>
        <View className="min-w-0 flex-1">
          <Text size="sm" weight="bold">
            {title}
          </Text>
          <Text size="xs" tone="muted">
            {details}
          </Text>
        </View>
        <ChevronRight size={20} color={colors['muted-foreground']} />
      </Card>
    </Pressable>
  );
}
