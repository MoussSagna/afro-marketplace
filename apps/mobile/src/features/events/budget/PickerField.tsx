import { ChevronDown, ChevronUp } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** Un choix qui s'ouvre juste sous son champ : pas de deuxième panneau par-dessus le premier. */
export function PickerField({
  label,
  value,
  icon,
  open,
  onToggle,
  children,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  open: boolean;
  onToggle(): void;
  children: ReactNode;
}) {
  const colors = useThemeColors();
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View className="gap-1.5">
      <Text size="xs" weight="semibold">
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${value}`}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        className="min-h-[48px] flex-row items-center gap-2.5 rounded-md border border-input bg-card px-3.5 active:opacity-80"
      >
        {icon}
        <Text className="flex-1">{value}</Text>
        <Chevron size={18} color={colors['muted-foreground']} />
      </Pressable>
      {open ? <View className="gap-3 pt-1">{children}</View> : null}
    </View>
  );
}
