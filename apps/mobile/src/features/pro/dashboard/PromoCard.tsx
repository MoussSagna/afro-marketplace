import { Image } from 'expo-image';
import { Rocket, TrendingUp } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { palettes } from '@/theme/palette';
import { CREAM } from '../../events/detail/EventBackdrop';
import { EVENT_TYPE_PHOTOS } from '../../events/eventDisplay';

/** « Booste ta visibilité » : la mise en avant payante, prévue après le lancement. Rien à toucher pour l'instant. */
export function PromoCard() {
  const { t } = useTranslation();
  const cream = { color: CREAM };
  return (
    <View className="gap-1.5 overflow-hidden rounded-2xl p-4" style={styles.card}>
      <Image source={EVENT_TYPE_PHOTOS.party} contentFit="cover" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, styles.veil]} />
      <View className="h-8 w-8 items-center justify-center rounded-full bg-white/15">
        <TrendingUp size={16} color={palettes.light.accent} />
      </View>
      <Text weight="bold" style={cream}>
        {t('pro.promoTitle')}
      </Text>
      <Text size="sm" style={cream} className="max-w-[240px]">
        {t('pro.promoText')}
      </Text>
      <View className="mt-1 flex-row items-center gap-1.5 self-start rounded-full bg-white/15 px-3 py-1.5">
        <Rocket size={14} color={CREAM} />
        <Text size="xs" weight="bold" style={cream}>
          {t('pro.promoSoon')}
        </Text>
      </View>
    </View>
  );
}

/** Le voile brun reste le même dans les deux thèmes : le texte crème doit se lire sur la photo. */
const styles = StyleSheet.create({
  card: { backgroundColor: '#3C281E' },
  veil: { backgroundColor: 'rgba(60, 40, 30, 0.78)' },
});
