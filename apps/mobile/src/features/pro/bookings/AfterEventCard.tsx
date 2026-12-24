import type { BookingSummary } from '@afro/common';
import { useRouter } from 'expo-router';
import { Star } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** « Après l'événement » : le client laisse un avis, le prestataire y répond ; et combien il en a reçu. */
export function AfterEventCard({ past }: { past: readonly BookingSummary[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const reviewed = past.filter((s) => s.review).length;
  return (
    <Card className="flex-row gap-3 p-4">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-success-muted">
        <Star size={20} color={colors.success} />
      </View>
      <View className="flex-1 gap-1">
        <Text weight="bold">{t('proBookings.afterTitle')}</Text>
        <Text size="sm" tone="muted">
          {t('proBookings.afterText')}
        </Text>
        <Badge className="mt-1">
          {`${t('proBookings.pastEvents', { count: past.length })} · ${t('proBookings.reviews', { count: reviewed })}`}
        </Badge>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/pro/avis')}
          className="min-h-touch justify-center self-start active:opacity-70"
        >
          <Text size="sm" weight="bold" tone="primary">
            {t('proBookings.seeReviews')}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}
