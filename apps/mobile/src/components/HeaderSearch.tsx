import { Search, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, TextInput } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/*
 * La recherche sous le titre d'un onglet (Messages, Mes événements) : une loupe à droite du titre ouvre
 * le champ, la liste se filtre à chaque lettre.
 */

/** Le champ déplié sous le titre, avec sa croix pour effacer. */
export function SearchField({
  value,
  onChange,
  placeholder,
  clearLabel,
  autoFocus = true,
  className = 'mt-2 h-11',
}: {
  value: string;
  onChange(value: string): void;
  placeholder: string;
  clearLabel: string;
  /** Ouvre le clavier dès l'affichage (non : un champ toujours visible dans la page). */
  autoFocus?: boolean;
  className?: string;
}) {
  const colors = useThemeColors();
  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(120)}
      className={cn('flex-row items-center gap-2 rounded-full bg-muted px-4', className)}
    >
      <Search size={18} color={colors['muted-foreground']} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors['muted-foreground']}
        accessibilityLabel={placeholder}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="never"
        className="flex-1 font-sans text-body text-foreground"
        style={{ paddingVertical: 0 }}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          onPress={() => onChange('')}
          hitSlop={10}
          className="h-6 w-6 items-center justify-center rounded-full bg-clay/40 active:opacity-70"
        >
          <X size={14} color={colors.foreground} strokeWidth={2.5} />
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

/** Un bouton rond à droite du titre (loupe, nouvelle conversation…). */
export function HeaderIconButton({
  label,
  hint,
  active = false,
  onPress,
  children,
}: {
  label: string;
  hint?: string;
  active?: boolean;
  onPress(): void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ expanded: active }}
      onPress={onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full active:bg-muted',
        active && 'bg-muted',
      )}
    >
      {children}
    </Pressable>
  );
}
