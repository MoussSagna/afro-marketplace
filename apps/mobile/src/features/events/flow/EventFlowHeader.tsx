import { EVENT_FLOW_STEPS } from '@afro/common';
import { ArrowLeft, X, type LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { RECAP_STEP } from './eventFlow';

function IconButton({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full active:bg-muted"
    >
      <Icon size={24} color={colors.foreground} strokeWidth={2.2} />
    </Pressable>
  );
}

/** Le haut du parcours : retour (sauf à l'étape 1), « Étape x sur 5 », croix, puis la progression. */
export function EventFlowHeader({
  step,
  onBack,
  onQuit,
}: {
  step: number;
  onBack(): void;
  onQuit(): void;
}) {
  const { t } = useTranslation();
  const text =
    step >= RECAP_STEP
      ? t('events.form.recap')
      : t('events.form.progress', { step, total: EVENT_FLOW_STEPS });
  return (
    <View className="pt-1">
      <View className="flex-row items-center gap-1 px-3 pb-2">
        {step > 1 ? (
          <IconButton icon={ArrowLeft} label={t('events.form.previousStep')} onPress={onBack} />
        ) : (
          <View className="w-11" />
        )}
        <Text size="xs" weight="bold" tone="muted" className="flex-1 text-center">
          {text}
        </Text>
        <IconButton icon={X} label={t('events.form.quit')} onPress={onQuit} />
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t('events.form.progressLabel')}
        accessibilityValue={{ min: 1, max: RECAP_STEP, now: step, text }}
        className="mx-5 h-1.5 overflow-hidden rounded-full bg-border"
      >
        <View
          className="h-full rounded-full bg-cta"
          style={{ width: `${(step / RECAP_STEP) * 100}%` }}
        />
      </View>
    </View>
  );
}
