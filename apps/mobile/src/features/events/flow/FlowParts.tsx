import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Heading, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { CATEGORY_ICONS } from '../../search/categoryIcons';

/** L'ombre légère des cartes du parcours. */
export const CARD_SHADOW = { boxShadow: '0 8px 24px rgba(43, 26, 18, 0.08)' };

/** Le titre et la phrase d'introduction d'une étape. */
export function StepTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <View className="mb-6 gap-2">
      <Heading level={1}>{title}</Heading>
      {intro ? (
        <Text size="sm" tone="muted">
          {intro}
        </Text>
      ) : null}
    </View>
  );
}

/** Le message d'erreur d'une étape, sous ses choix. */
export function StepError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Text size="sm" tone="destructive" accessibilityRole="alert" className="mt-3">
      {message}
    </Text>
  );
}

/** La coche des cartes choisies : ronde (un seul choix) ou carrée (plusieurs). */
export function Tick({ checked, square = false }: { checked: boolean; square?: boolean }) {
  const colors = useThemeColors();
  if (!square && !checked) return null;
  return (
    <View
      className={cn(
        'h-6 w-6 items-center justify-center border-2',
        square ? 'rounded-md' : 'rounded-full',
        checked ? 'border-primary bg-primary' : 'border-input bg-card',
      )}
    >
      {checked ? <Check size={14} color={colors['primary-foreground']} strokeWidth={3.2} /> : null}
    </View>
  );
}

/** Le carré arrondi qui porte l'icône d'une carte (plein quand la carte est choisie). */
export function IconBox({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <View
      className={cn(
        'h-11 w-11 items-center justify-center rounded-xl',
        active ? 'bg-primary' : 'bg-muted',
      )}
    >
      {children}
    </View>
  );
}

/** L'icône d'une famille de prestations, dans son carré. */
export function GroupIcon({ slug, active = false }: { slug: string; active?: boolean }) {
  const colors = useThemeColors();
  const xml = CATEGORY_ICONS[slug];
  return (
    <IconBox active={active}>
      {xml ? (
        <SvgXml
          xml={xml}
          width={30}
          height={30}
          color={active ? colors['primary-foreground'] : colors.primary}
        />
      ) : null}
    </IconBox>
  );
}
