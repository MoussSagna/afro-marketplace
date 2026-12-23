import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Avatar, Card, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

/**
 * Le haut de Mon compte : avatar (ou initiales), nom, email et « Membre depuis… » ;
 * toute la ligne ouvre « Mes informations ».
 */
export function AccountProfile({
  name,
  email,
  avatarUrl,
  memberSince,
  hint,
  onPress,
}: {
  name: string;
  email: string;
  avatarUrl?: string;
  /** « Membre depuis mars 2025 », déjà traduit. */
  memberSince?: string;
  hint: string;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, email, memberSince].filter(Boolean).join(', ')}
      accessibilityHint={hint}
      onPress={onPress}
      className="flex-row items-center gap-4 rounded-2xl py-1 active:opacity-70"
    >
      <Avatar name={name} uri={avatarUrl} size="lg" />
      <View className="min-w-0 flex-1 gap-0.5">
        <Text weight="bold" numberOfLines={1} className="text-[22px] leading-[28px]">
          {name}
        </Text>
        <Text size="sm" tone="muted" numberOfLines={1}>
          {email}
        </Text>
        {memberSince ? (
          <Text size="caption" tone="muted" numberOfLines={1}>
            {memberSince}
          </Text>
        ) : null}
      </View>
      <ChevronRight size={22} color={colors['muted-foreground']} />
    </Pressable>
  );
}

/** Un bloc de réglages : une carte blanche aux grands coins, les lignes séparées par des traits fins. */
export function AccountSettingsGroup({ children }: { children: ReactNode }) {
  return <Card className="rounded-3xl px-0 py-1">{children}</Card>;
}

/**
 * Une ligne de réglage : icône, libellé, valeur actuelle (Apparence, Langue), chevron.
 * `destructive` : rouge, sans chevron (Se déconnecter).
 */
export function AccountSettingsItem({
  icon: Icon,
  label,
  value,
  onPress,
  destructive = false,
  last = false,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
  onPress(): void;
  destructive?: boolean;
  last?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      className="pl-5 active:opacity-70"
    >
      <View
        className={cn(
          'min-h-[50px] flex-row items-center gap-4 py-2.5 pr-4',
          !last && 'border-b border-border',
        )}
      >
        <Icon
          size={22}
          color={destructive ? colors.destructive : colors.foreground}
          strokeWidth={1.8}
        />
        <Text
          size="sm"
          tone={destructive ? 'destructive' : 'default'}
          weight={destructive ? 'semibold' : 'regular'}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          className="flex-1 text-[16px]"
        >
          {label}
        </Text>
        {value ? (
          <Text size="sm" tone="muted" className="text-[15px]">
            {value}
          </Text>
        ) : null}
        {destructive ? null : <ChevronRight size={20} color={colors.foreground} />}
      </View>
    </Pressable>
  );
}
