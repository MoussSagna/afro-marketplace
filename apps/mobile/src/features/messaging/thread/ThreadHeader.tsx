import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** L'en-tête du fil : retour, la personne et l'événement, puis ce qui va à droite (badge ou menu). */
export function ThreadHeader({
  name,
  subtitle,
  avatar,
  onBack,
  children,
}: {
  name: string;
  subtitle?: string;
  avatar?: ReactNode;
  onBack(): void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View
      className="flex-row items-center gap-3 border-b border-border px-4 py-2"
      accessibilityLabel={name ? t('messages.conversationWith', { name }) : undefined}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('messages.back')}
        onPress={onBack}
        className="min-h-touch min-w-touch items-center justify-center rounded-full border border-border bg-card"
      >
        <ChevronLeft size={22} color={colors.foreground} />
      </Pressable>
      {avatar}
      <View className="min-w-0 flex-1">
        <Text weight="bold" numberOfLines={1} accessibilityRole="header">
          {name}
        </Text>
        {subtitle ? (
          <Text size="xs" tone="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}
