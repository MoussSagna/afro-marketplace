import { profileCompletion, type MyProviderDetails } from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronRight, ClipboardList } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';

/** « Complète ta fiche : 67 % », qui mène à l'onglet Profil ; rien à 100 %. */
export function CompleteProfileCard({ details }: { details: MyProviderDetails }) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const { percent } = profileCompletion(details.profile, details.media, details.offerings);
  if (percent >= 100) return null;
  const title = t('pro.completeTitle', { percent });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${t('pro.completeHint')}`}
      onPress={() => router.navigate('/pro/profil')}
      className="flex-row items-center gap-3 rounded-2xl bg-warning-muted p-3.5 active:opacity-80"
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-ochre">
        <ClipboardList size={22} color={palettes.light.card} />
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <Text weight="bold">{title}</Text>
        <Text size="xs" tone="muted">
          {t('pro.completeHint')}
        </Text>
        <View className="mt-1 h-2.5 overflow-hidden rounded-full bg-card">
          <View className="h-full rounded-full bg-ochre" style={{ width: `${percent}%` }} />
        </View>
      </View>
      <ChevronRight size={20} color={colors.foreground} />
    </Pressable>
  );
}
