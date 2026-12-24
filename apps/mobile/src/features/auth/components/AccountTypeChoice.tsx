import type { AccountType } from '@afro/common';
import { CalendarHeart, Store, type LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

const OPTIONS: { value: AccountType; icon: LucideIcon }[] = [
  { value: 'client', icon: CalendarHeart },
  { value: 'provider', icon: Store },
];

/**
 * V2-1a : le choix du type de compte à l'inscription, comme sur le site. Un compte est client OU
 * prestataire, pour toujours : on le demande avant de créer le compte (Google compris).
 */
export function AccountTypeChoice({
  value,
  onChange,
}: {
  value: AccountType;
  onChange(value: AccountType): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View className="gap-2">
      <Text weight="semibold">{t('auth.accountTypeTitle')}</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('auth.accountTypeTitle')}
        className="flex-row gap-3"
      >
        {OPTIONS.map(({ value: option, icon: Icon }) => {
          const selected = option === value;
          const { label, hint } = t(`auth.accountTypes.${option}`, { returnObjects: true });
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${label}, ${hint}`}
              onPress={() => onChange(option)}
              className={cn(
                'flex-1 gap-1 rounded-2xl border-2 p-3 active:opacity-80',
                selected ? 'border-primary bg-secondary' : 'border-border bg-card',
              )}
            >
              <Icon size={24} color={selected ? colors.primary : colors['muted-foreground']} />
              <Text size="sm" weight="semibold">
                {label}
              </Text>
              <Text size="xs" tone="muted">
                {hint}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text size="xs" tone="muted">
        {t('auth.accountTypeHint')}
      </Text>
    </View>
  );
}
