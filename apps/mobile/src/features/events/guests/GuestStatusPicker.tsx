import { EVENT_GUEST_STATUS_ORDER, type EventGuestStatus } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { GUEST_STATUS_DISPLAY } from './guestDisplay';

/** Les trois réponses côte à côte (fiche et formulaire d'un invité). */
export function GuestStatusPicker({
  value,
  onChange,
  disabled = false,
}: {
  /** `null` : aucune réponse choisie (action sur plusieurs invités). */
  value: EventGuestStatus | null;
  /** Appelé seulement quand la réponse change. */
  onChange(status: EventGuestStatus): void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View className="flex-row gap-2">
      {EVENT_GUEST_STATUS_ORDER.map((status) => {
        const { icon: Icon, color, active } = GUEST_STATUS_DISPLAY[status];
        const on = value === status;
        return (
          <Pressable
            key={status}
            accessibilityRole="button"
            accessibilityState={{ selected: on, disabled }}
            disabled={disabled}
            onPress={() => {
              if (!on) onChange(status);
            }}
            className={cn(
              'min-h-[56px] flex-1 items-center justify-center gap-1 rounded-xl border-[1.5px] px-1 active:opacity-80',
              on ? active : 'border-border bg-card',
            )}
          >
            <Icon size={18} color={on ? colors[color] : colors.foreground} />
            <Text size="xs" weight="bold" numberOfLines={1}>
              {t(`events.guestList.statuses.${status}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
