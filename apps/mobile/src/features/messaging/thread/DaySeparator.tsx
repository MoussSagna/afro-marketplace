import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDay, todayIso } from '@/lib/dates';

/** Le jour, au milieu du fil, avant son premier message : « Aujourd'hui », « Hier », « mer. 18 nov. ». */
export function DaySeparator({ day }: { day: string }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const now = new Date();
  const yesterday = todayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const label =
    day === todayIso(now)
      ? t('messages.today')
      : day === yesterday
        ? t('messages.yesterday')
        : shortDay(day, locale);
  return (
    <View className="my-1 self-center rounded-full bg-muted px-3.5 py-1">
      <Text size="xs" weight="bold" tone="muted">
        {label}
      </Text>
    </View>
  );
}
