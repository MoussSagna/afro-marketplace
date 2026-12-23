import { Lightbulb } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** « Astuce : réponds vite », sous les demandes à traiter, avec un lien vers celles qu'on a laissées passer. */
export function ReplyFastTip({
  responseTimeHours,
  onSeeClosed,
}: {
  responseTimeHours?: number;
  onSeeClosed(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Card className="flex-row gap-3 rounded-2xl p-4">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-warning-muted">
        <Lightbulb size={20} color={colors.ochre} />
      </View>
      <View className="min-w-0 flex-1">
        <Text weight="bold">{t('proRequests.tipTitle')}</Text>
        <Text size="sm" tone="muted">
          {t('proRequests.tipText')}
          {responseTimeHours === undefined
            ? ''
            : ` ${t('proRequests.tipDelay', { hours: responseTimeHours })}`}
        </Text>
        <Text
          size="sm"
          weight="bold"
          tone="primary"
          accessibilityRole="button"
          onPress={onSeeClosed}
          className="pb-1 pt-3"
        >
          {t('proRequests.tipLink')}
        </Text>
      </View>
    </Card>
  );
}
