import {
  guestFullName,
  useAddEventGuest,
  useDeleteEventGuests,
  useSetEventGuestsStatus,
  useUpdateEventGuest,
  type EventGuest,
  type EventGuestInput,
} from '@afro/common';
import { Mail, Pencil, Phone, Trash2, Utensils, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { GuestAvatar } from './GuestAvatar';
import { GuestForm } from './GuestForm';
import { GuestStatusPicker } from './GuestStatusPicker';
import { useGuestParty } from './guestDisplay';

type GuestSheetProps = {
  eventId: string;
  /** L'invité affiché (`null` : aucun). */
  guest: EventGuest | null;
  /** Le formulaire d'ajout. */
  adding: boolean;
  /** Tous les invités de l'événement, pour repérer les doublons. */
  guests: readonly EventGuest[];
  groups: readonly string[];
  onClose(): void;
};

/**
 * Le panneau du bas de l'onglet « Invités » : ajouter un invité, ou la fiche d'un invité avec « Modifier » et
 * « Supprimer ». Un seul panneau dont le contenu change : sur iPhone, une fenêtre ne s'ouvre pas de façon fiable
 * pendant qu'une autre se ferme.
 */
export function GuestSheet({ eventId, guest, adding, guests, groups, onClose }: GuestSheetProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'details' | 'edit' | 'delete'>('details');
  const add = useAddEventGuest(eventId);
  const update = useUpdateEventGuest(eventId);

  function close() {
    setMode('details');
    onClose();
  }

  async function save(input: EventGuestInput) {
    const name = guestFullName(input);
    if (guest) await update.mutateAsync({ guestId: guest.id, input });
    else await add.mutateAsync(input);
    close();
    toast(
      guest
        ? {
            title: t('events.guestList.updated'),
            description: t('events.guestList.updatedHint', { name }),
          }
        : {
            title: t('events.guestList.added'),
            description: t('events.guestList.addedHint', { name }),
          },
    );
  }

  const title = !guest
    ? t('events.guestList.add')
    : {
        details: guestFullName(guest),
        edit: t('events.guestList.editTitle'),
        delete: t('events.guestList.deleteTitle'),
      }[mode];
  return (
    <BottomSheet
      visible={adding || !!guest}
      onClose={close}
      title={title}
      closeLabel={t('events.guestList.close')}
    >
      {!guest || mode === 'edit' ? (
        <GuestForm guest={guest ?? undefined} guests={guests} groups={groups} onSubmit={save} />
      ) : mode === 'delete' ? (
        <DeleteGuest guest={guest} onCancel={() => setMode('details')} onDeleted={close} />
      ) : (
        <GuestDetails
          guest={guest}
          onEdit={() => setMode('edit')}
          onDelete={() => setMode('delete')}
        />
      )}
    </BottomSheet>
  );
}

/** La confirmation avant de supprimer, dans le même panneau. */
function DeleteGuest({
  guest,
  onCancel,
  onDeleted,
}: {
  guest: EventGuest;
  onCancel(): void;
  onDeleted(): void;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const remove = useDeleteEventGuests(guest.eventId);
  const name = guestFullName(guest);

  async function confirm() {
    try {
      // `mutateAsync` : la fiche disparaît avec l'invité, un `onSuccess` de `mutate` ne serait pas appelé.
      await remove.mutateAsync([guest.id]);
    } catch {
      return; // L'erreur s'affiche dans le panneau (`remove.error`).
    }
    onDeleted();
    toast({
      title: t('events.guestList.deleted'),
      description: t('events.guestList.deletedHint', { name }),
    });
  }

  return (
    <>
      <Text>{t('events.guestList.deleteMessage', { name })}</Text>
      {guest.companions + guest.children > 0 ? (
        <View className="rounded-xl bg-warning-muted p-3">
          <Text size="sm" className="text-warning">
            {t('events.guestList.deleteParty')}
          </Text>
        </View>
      ) : null}
      {remove.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {t('events.guestList.deleteFailed', { reason: apiError(remove.error) })}
        </Text>
      ) : null}
      <View className="flex-row gap-3">
        <Button
          variant="outline"
          size="md"
          className="flex-1"
          disabled={remove.isPending}
          onPress={onCancel}
        >
          {t('common.cancel')}
        </Button>
        <Button
          variant="destructive"
          size="md"
          className="flex-1"
          loading={remove.isPending}
          onPress={() => void confirm()}
        >
          {t('events.guestList.deleteConfirm')}
        </Button>
      </View>
    </>
  );
}

/** La fiche : ses coordonnées, ses notes, sa réponse en un toucher, puis « Modifier » et « Supprimer ». */
function GuestDetails({
  guest,
  onEdit,
  onDelete,
}: {
  guest: EventGuest;
  onEdit(): void;
  onDelete(): void;
}) {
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
        <GuestStatusPicker
          value={guest.status}
          disabled={setStatus.isPending}
          onChange={(status) => {
            setOpenFailed(false);
            setStatus.mutate({ guestIds: [guest.id], status });
          }}
        />
      </View>

      {error ? (
        <Text size="sm" accessibilityRole="alert" className="text-destructive">
          {error}
        </Text>
      ) : null}

      <View>
        <Pressable
          accessibilityRole="button"
          onPress={onEdit}
          className="min-h-touch flex-row items-center gap-3 border-t border-border active:opacity-70"
        >
          <Pencil size={20} color={colors.foreground} />
          <Text weight="bold">{t('events.guestList.edit')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onDelete}
          className="min-h-touch flex-row items-center gap-3 border-t border-border active:opacity-70"
        >
          <Trash2 size={20} color={colors.destructive} />
          <Text weight="bold" tone="destructive">
            {t('events.guestList.delete')}
          </Text>
        </Pressable>
      </View>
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
