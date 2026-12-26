import { useRouter } from 'expo-router';
import { ChevronRight, Megaphone } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { useOpenOpportunities } from './useOpenOpportunities';

/** Tableau de bord : « 2 besoins pour toi ». L'entrée principale des opportunités (pas d'onglet en bas). */
export function OpportunitiesBanner() {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const count = useOpenOpportunities().open.length;
  if (count === 0) return null;
  const title = t('opportunities.banner', { count });
  const hint = t('opportunities.bannerHint', { count });
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${title}, ${hint}`}
      onPress={() => router.push('/pro/opportunites')}
      className="flex-row items-center gap-3.5 rounded-2xl bg-sidebar p-4 active:opacity-80"
    >
      <Megaphone size={24} color={colors['sidebar-foreground']} />
      <View className="flex-1 gap-0.5">
        <Text weight="bold" className="text-[17px] leading-[22px] text-sidebar-foreground">
          {title}
        </Text>
        <Text size="sm" className="text-sidebar-foreground">
          {hint}
        </Text>
      </View>
      <ChevronRight size={20} color={colors['sidebar-foreground']} />
    </Pressable>
  );
}
