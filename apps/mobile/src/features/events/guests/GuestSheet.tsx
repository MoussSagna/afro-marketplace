import {
  EVENT_GUEST_STATUS_ORDER,
  guestFullName,
  useSetEventGuestsStatus,
  type EventGuest,
} from '@afro/common';
import { Mail, Phone, Utensils, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { shortDate } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { GuestAvatar } from './GuestAvatar';
import { GUEST_STATUS_DISPLAY, useGuestParty } from './guestDisplay';

/** La fiche d'un invité, dans un panneau du bas : ses coordonnées, ses notes et sa réponse en un toucher. */
export function GuestSheet({ guest, onClose }: { guest: EventGuest | null; onClose(): void }) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      visible={!!guest}
      onClose={onClose}
      title={guest ? guestFullName(guest) : ''}
      closeLabel={t('events.guestList.close')}
    >
      {guest ? <GuestDetails guest={guest} /> : null}
    </BottomSheet>
  );
}

function GuestDetails({ guest }: { guest: EventGuest }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const party = useGuestParty()(guest);
  const setStatus = useSetEventGuestsStatus(guest.eventId);
  const [openFailed, setOpenFailed] = useState(false);
  const { email, phone, notes } = guest;

  function open(url: string) {
    setOpenFailed(false);
    // Un appareil sans téléphone ni messagerie (une tablette) refuse ces liens.
    Linking.openURL(url).catch(() => setOpenFailed(true));
  }

  // Les messages s'écrivent dans la fiche : un toast resterait caché derrière le panneau.
  const error = openFailed
    ? t('events.guestList.openFailed')
    : setStatus.isError
      ? t('events.guestList.replyFailed', { reason: apiError(setStatus.error) })
      : null;

  return (
    <>
      <View className="flex-row items-center gap-3">
        <GuestAvatar guest={guest} />
        <Text size="sm" tone="muted" className="flex-1">
          {[
            guest.group,
            party,
            t('events.guestList.addedOn', {
              date: shortDate(guest.createdAt.slice(0, 10), locale),
            }),
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </View>

      {email || phone || notes ? (
        <View>
          {email ? (
            <ContactRow
              icon={Mail}
              text={email}
              label={t('events.guestList.sendEmail', { email })}
              onPress={() => open(`mailto:${email}`)}
            />
          ) : null}
          {phone ? (
            <ContactRow
              icon={Phone}
              text={phone}
              label={t('events.guestList.call', { phone })}
              onPress={() => open(`tel:${phone.replace(/[^\d+]/g, '')}`)}
            />
          ) : null}
          {notes ? (
            <View className="min-h-touch flex-row items-center gap-3">
              <Utensils size={20} color={colors['muted-foreground']} />
              <Text className="flex-1">{notes}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View className="gap-2">
        <Text size="sm" weight="bold" tone="muted">
          {t('events.guestList.reply')}
        </Text>
        <View className="flex-row gap-2">
          {EVENT_GUEST_STATUS_ORDER.map((status) => {
            const { icon: Icon, color, active } = GUEST_STATUS_DISPLAY[status];
            const on = guest.status === status;
            return (
              <Pressable
                key={status}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled: setStatus.isPending }}
                disabled={setStatus.isPending}
                onPress={() => {
                  setOpenFailed(false);
                  if (!on) setStatus.mutate({ guestIds: [guest.id], status });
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
      </View>

      {error ? (
        <Text size="sm" accessibilityRole="alert" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </>
  );
}

/** Une coordonnée qu'on touche pour écrire ou appeler. */
function ContactRow({
  icon: Icon,
  text,
  label,
  onPress,
}: {
  icon: LucideIcon;
  text: string;
  label: string;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-touch flex-row items-center gap-3 active:opacity-70"
    >
      <Icon size={20} color={colors['muted-foreground']} />
      <Text weight="medium" tone="primary" className="flex-1">
        {text}
      </Text>
    </Pressable>
  );
}
