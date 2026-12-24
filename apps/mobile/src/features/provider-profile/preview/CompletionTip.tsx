import { profileCompletion, type MyProviderDetails } from '@afro/common';
import { ArrowRight, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';

/** « Visible seulement par toi » : où en est la fiche et la prochaine étape. Rien si elle est complète. */
export function CompletionTip({
  details,
  onComplete,
}: {
  details: MyProviderDetails;
  onComplete(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { percent, tips } = profileCompletion(details.profile, details.media, details.offerings);
  const next = tips[0];
  if (!next) return null;
  return (
    <View
      testID="completion-tip"
      className="mt-4 flex-row gap-3 rounded-2xl border-[1.5px] border-dashed border-ochre bg-warning-muted p-3.5"
    >
      <View className="h-8 w-8 items-center justify-center rounded-full bg-ochre">
        <Sparkles size={16} color={palettes.light.card} />
      </View>
      <View className="min-w-0 flex-1 gap-1.5">
        <Text size="sm" weight="bold">
          {t('profile.onlyYou')}
        </Text>
        <Text size="sm">
          {t('profile.completion', { percent, step: t(`profile.nextStep.${next.id}`) })}
        </Text>
        <View className="h-1.5 overflow-hidden rounded-full bg-card">
          <View className="h-full rounded-full bg-ochre" style={{ width: `${percent}%` }} />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onComplete}
          hitSlop={8}
          className="flex-row items-center gap-1 self-start py-1 active:opacity-70"
        >
          <Text size="sm" weight="bold" tone="primary">
            {t('profile.completeMine')}
          </Text>
          <ArrowRight size={16} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}
