import type { PlannedEvent } from '@afro/common';
import { useRouter } from 'expo-router';
import { CalendarDays, MapPin, Pencil, Users, type LucideIcon } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HEADER_BAR_HEIGHT } from '@/components/dynamic-header';
import { Button, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { palettes } from '@/theme/palette';
import { EVENT_TYPE_ICONS } from '../eventDisplay';
import { useWhen } from '../useWhen';
import { CREAM, EventBackdrop } from './EventBackdrop';

/**
 * Le bandeau de « Mon événement » (comme sur le site) : type, nom, date et jours restants, lieu, invités
 * prévus, « Modifier ». Il passe sous le header dynamique ; `titleProps` lui donne la position du nom.
 */
export function EventBanner({
  event,
  titleProps,
}: {
  event: PlannedEvent;
  titleProps: ComponentProps<typeof View>;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const when = useWhen();
  const TypeIcon = EVENT_TYPE_ICONS[event.type];
  return (
    <View
      className="overflow-hidden rounded-b-3xl px-5 pb-5"
      style={{ paddingTop: insets.top + HEADER_BAR_HEIGHT + 8 }}
    >
      <EventBackdrop />
      <View style={styles.pill}>
        <TypeIcon size={14} color={CREAM} />
        <Text size="xs" weight="bold" style={styles.cream}>
          {t(`events.types.${event.type}`)}
        </Text>
      </View>
      <View {...titleProps} className="mt-2.5">
        <Heading style={styles.cream}>{event.name}</Heading>
      </View>
      <View className="mt-2.5 gap-1.5">
        <Meta icon={CalendarDays}>{`${eventDay(event.date, locale)} · ${when(event.date)}`}</Meta>
        <Meta icon={MapPin}>{`${event.city} (${event.postalCode})`}</Meta>
        {/* Les invités PRÉVUS à la création, pas les invités enregistrés (onglet à venir, M-17). */}
        <Meta icon={Users}>{t('events.detail.plannedGuests', { count: event.guestCount })}</Meta>
      </View>
      <Button
        variant="ghost"
        size="sm"
        className="mt-4 self-end"
        style={{ backgroundColor: CREAM }}
        accessibilityLabel={t('events.detail.edit')}
        onPress={() =>
          router.push({
            pathname: '/evenements/[eventId]/modifier',
            params: { eventId: event.id },
          })
        }
        icon={<Pencil size={15} color={palettes.light.primary} />}
      >
        <Text size="sm" weight="bold" style={{ color: palettes.light.primary }}>
          {t('events.detail.editShort')}
        </Text>
      </Button>
    </View>
  );
}

function Meta({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Icon size={16} color={CREAM} />
      <Text size="sm" weight="semibold" className="flex-1" style={styles.cream}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cream: { color: CREAM },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(253, 247, 240, 0.2)',
  },
});
