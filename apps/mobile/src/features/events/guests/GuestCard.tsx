import { guestFullName, type EventGuest } from '@afro/common';
import { Check, Mail, Phone, Utensils } from 'lucide-react-native';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { GuestAvatar } from './GuestAvatar';
import { GUEST_STATUS_DISPLAY, useGuestParty } from './guestDisplay';

/**
 * La carte d'un invité : initiales, nom (barré s'il a décliné), groupe, accompagnants et enfants, une icône
 * par information renseignée, et sa réponse. Toute la carte ouvre la fiche, où l'on change la réponse.
 * Avec `selected` (vrai ou faux), la liste est en mode sélection : la carte a une case, la toucher la coche.
 */
export const GuestCard = memo(function GuestCard({
  guest,
  onPress,
  selected,
}: {
  guest: EventGuest;
  onPress(id: string): void;
  selected?: boolean;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const party = useGuestParty()(guest);
  const name = guestFullName(guest);
  const { icon: StatusIcon, badge, color } = GUEST_STATUS_DISPLAY[guest.status];
  const status = t(`events.guestList.statuses.${guest.status}`);
  const selecting = selected !== undefined;
  const infos = [
    { icon: Utensils, label: t('events.guestList.hasNotes'), on: !!guest.notes },
    { icon: Phone, label: t('events.guestList.hasPhone'), on: !!guest.phone },
    { icon: Mail, label: t('events.guestList.hasEmail'), on: !!guest.email },
  ].filter((info) => info.on);

  return (
    <Pressable
      testID="guest-card"
      accessibilityRole={selecting ? 'checkbox' : 'button'}
      accessibilityState={selecting ? { checked: selected } : undefined}
      accessibilityLabel={[name, status, guest.group, party, ...infos.map((i) => i.label)]
        .filter(Boolean)
        .join(', ')}
      accessibilityHint={selecting ? undefined : t('events.guestList.openHint')}
      onPress={() => onPress(guest.id)}
      className={cn(
        'flex-row items-center gap-3 rounded-xl border bg-card p-3 active:opacity-80',
        selected ? 'border-primary' : 'border-border',
      )}
    >
      {selecting ? (
        <View
          className={cn(
            'h-6 w-6 items-center justify-center rounded-md border-[1.5px]',
            selected ? 'border-primary bg-primary' : 'border-input',
          )}
        >
          {selected ? (
            <Check size={16} color={colors['primary-foreground']} strokeWidth={3} />
          ) : null}
        </View>
      ) : null}
      <GuestAvatar guest={guest} />
      <View className="flex-1 gap-0.5">
        <Text
          weight="bold"
          className={cn(guest.status === 'declined' && 'text-muted-foreground line-through')}
        >
          {name}
        </Text>
        {guest.group ? (
          <Text size="xs" tone="muted" numberOfLines={1}>
            {guest.group}
          </Text>
        ) : null}
        {party || infos.length > 0 ? (
          <View className="flex-row flex-wrap items-center gap-2">
            {party ? (
              <Text size="xs" tone="muted">
                {party}
              </Text>
            ) : null}
            {infos.map(({ icon: Icon, label }) => (
              <Icon key={label} size={14} color={colors['muted-foreground']} />
            ))}
          </View>
        ) : null}
      </View>
      <Badge
        variant={badge}
        className="self-center"
        icon={<StatusIcon size={13} color={colors[color]} />}
      >
        {status}
      </Badge>
    </Pressable>
  );
});
