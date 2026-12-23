import { plannedEventTypeSchema, type PlannedEventType } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { EVENT_TYPE_ICONS } from '../eventDisplay';
import { CARD_SHADOW } from './eventFlow';
import { IconBox, StepError, StepTitle, Tick } from './FlowParts';

/** Étape 1 · Type : six tuiles (icône, nom, précision), deux par ligne. */
export function TypeStep({
  value,
  onPick,
  error,
}: {
  value: string;
  onPick(type: PlannedEventType): void;
  error?: string;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View>
      <StepTitle title={t('events.form.typeQuestion')} intro={t('events.form.typeIntro')} />
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap justify-between gap-y-3">
        {plannedEventTypeSchema.options.map((type) => {
          const Icon = EVENT_TYPE_ICONS[type];
          const checked = value === type;
          return (
            <Pressable
              key={type}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              accessibilityLabel={t(`events.types.${type}`)}
              accessibilityHint={t(`events.typeHints.${type}`)}
              onPress={() => onPick(type)}
              style={CARD_SHADOW}
              className={cn(
                'min-h-[120px] w-[48.5%] gap-2.5 rounded-2xl border-2 bg-card p-4 active:opacity-80',
                checked ? 'border-primary' : 'border-transparent',
              )}
            >
              <IconBox active={checked}>
                <Icon
                  size={22}
                  color={checked ? colors['primary-foreground'] : colors.primary}
                  strokeWidth={2}
                />
              </IconBox>
              <View>
                <Text weight="bold">{t(`events.types.${type}`)}</Text>
                <Text size="xs" tone="muted">
                  {t(`events.typeHints.${type}`)}
                </Text>
              </View>
              <View className="absolute right-3 top-3">
                <Tick checked={checked} />
              </View>
            </Pressable>
          );
        })}
      </View>
      <StepError message={error} />
    </View>
  );
}
