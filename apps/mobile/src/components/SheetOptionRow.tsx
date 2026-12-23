import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** Une action dans un menu en panneau du bas (« ⋮ » d'un événement, « ⋯ » d'une demande) : icône et libellé. */
export function SheetOptionRow({
  icon: Icon,
  label,
  danger = false,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  /** Une action qui supprime ou refuse : en rouge. */
  danger?: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-3 rounded-xl px-3 active:bg-muted"
    >
      <Icon size={20} color={danger ? colors.destructive : colors.foreground} />
      <Text weight="semibold" tone={danger ? 'destructive' : 'default'}>
        {label}
      </Text>
    </Pressable>
  );
}
