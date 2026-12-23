import { GUEST_MAX, GUEST_SHORTCUTS, GUEST_STEP } from '@afro/common';
import { Minus, Plus, type LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';
import { Chip, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { StepError, StepTitle } from './FlowParts';

function RoundButton({
  icon: Icon,
  label,
  disabled,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  disabled: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        'h-[52px] w-[52px] items-center justify-center rounded-full border-[1.5px] border-border bg-card active:opacity-80',
        disabled && 'opacity-40',
      )}
    >
      <Icon size={22} color={colors.primary} strokeWidth={2.4} />
    </Pressable>
  );
}

/** Étape 3 · Invités : un grand nombre (− / + par 10, ou saisie au clavier) et des raccourcis. */
export function GuestsStep({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange(value: string): void;
  error?: string;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const count = Number(value) || 0;
  const set = (n: number) => onChange(String(Math.min(GUEST_MAX, Math.max(1, n))));
  return (
    <View>
      <StepTitle title={t('events.form.guestsQuestion')} intro={t('events.form.guestsIntro')} />
      <View className="mt-3 flex-row items-center justify-between px-2">
        <RoundButton
          icon={Minus}
          label={t('events.form.guestsLess', { count: GUEST_STEP })}
          disabled={count <= 1}
          onPress={() => set(count - GUEST_STEP)}
        />
        <View className="flex-1 items-center">
          <TextInput
            accessibilityLabel={t('events.form.guests')}
            accessibilityHint={error}
            aria-invalid={Boolean(error)}
            value={value}
            onChangeText={(text) => onChange(text.replace(/\D/g, ''))}
            keyboardType="number-pad"
            maxLength={4}
            placeholder="0"
            placeholderTextColor={colors['muted-foreground']}
            className="w-full py-0 text-center font-sans-bold text-primary"
            style={{ fontSize: 56 }}
          />
          <Text size="sm" weight="bold" tone="muted" importantForAccessibility="no">
            {t('events.form.guestsUnit')}
          </Text>
        </View>
        <RoundButton
          icon={Plus}
          label={t('events.form.guestsMore', { count: GUEST_STEP })}
          disabled={count >= GUEST_MAX}
          onPress={() => set(count + GUEST_STEP)}
        />
      </View>
      <StepError message={error} />
      <View className="mt-7 flex-row flex-wrap justify-center gap-2">
        {GUEST_SHORTCUTS.map((n) => {
          const last = n === GUEST_SHORTCUTS.at(-1);
          return (
            <Chip
              key={n}
              selected={last ? count >= n : count === n}
              onPress={() => set(n)}
              className="min-h-touch"
            >
              {last ? t('events.form.guestsAndMore', { count: n }) : String(n)}
            </Chip>
          );
        })}
      </View>
    </View>
  );
}
