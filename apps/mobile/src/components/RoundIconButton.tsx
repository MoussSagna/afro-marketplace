import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/** Un bouton rond avec une icône : « − » et « + » d'un nombre, mois précédent et suivant. */
export function RoundIconButton({
  icon: Icon,
  label,
  size = 'md',
  tone = 'primary',
  disabled = false,
  onPress,
}: {
  icon: LucideIcon;
  /** Lu par VoiceOver. */
  label: string;
  size?: 'md' | 'lg';
  tone?: 'primary' | 'foreground';
  disabled?: boolean;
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
        'items-center justify-center rounded-full border-[1.5px] border-border bg-card active:opacity-80',
        size === 'lg' ? 'h-[52px] w-[52px]' : 'h-11 w-11',
        disabled && 'opacity-40',
      )}
    >
      <Icon size={size === 'lg' ? 22 : 18} color={colors[tone]} strokeWidth={2.4} />
    </Pressable>
  );
}
