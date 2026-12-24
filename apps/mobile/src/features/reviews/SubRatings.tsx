import type { Review } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';

const SUB_RATINGS = ['quality', 'punctuality', 'value'] as const;

/** Les trois sous-notes d'un avis, en petit : « Ponctualité : 4/5 » (« Mes avis » et « Avis reçus »). */
export function SubRatings({ subRatings }: { subRatings: NonNullable<Review['subRatings']> }) {
  const { t } = useTranslation();
  return (
    <View className="flex-row flex-wrap gap-x-3 gap-y-1">
      {SUB_RATINGS.map((key) => (
        <Text key={key} size="xs" tone="muted">
          {`${t(`review.${key}`)} : ${subRatings[key]}/5`}
        </Text>
      ))}
    </View>
  );
}
