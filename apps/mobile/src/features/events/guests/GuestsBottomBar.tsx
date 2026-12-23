import {
  guestFullName,
  sortGuests,
  useDeleteEventGuests,
  useEventGuests,
  useSetEventGuestsStatus,
  type EventGuestStatus,
  type PlannedEvent,
} from '@afro/common';
import { Download, FileUp, Plus, Trash2, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfirmModal } from '@/components/ConfirmModal';
import { Button, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar } from '../EventChrome';
import { GuestStatusPicker } from './GuestStatusPicker';
import { useExportGuests } from './useExportGuests';
import type { GuestSelection } from './useGuestSelection';

/** Combien de noms écrire avant « et N autres ». */
const NAMES_SHOWN = 3;

/** La barre du bas de l'onglet « Invités » : « Importer » et « Ajouter un invité », ou les actions sur les invités choisis. */
export function GuestsBottomBar({
  event,
  selection,
  onAdd,
  onImport,
}: {
  event: PlannedEvent;
  selection: GuestSelection;
  onAdd(): void;
  onImport(): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (selection.active) return <SelectionBar event={event} selection={selection} />;
  return (
    <EventBottomBar>
      <Button
        variant="outline"
        size="md"
        accessibilityLabel={t('events.guestImport.title')}
        onPress={onImport}
        icon={<FileUp size={18} color={colors.primary} />}
      >
        {t('events.guestImport.open')}
      </Button>
      <View className="flex-1">
        <Button
          size="md"
          fullWidth
          onPress={onAdd}
          icon={<Plus size={18} color={colors['cta-foreground']} />}
        >
          {t('events.guestList.add')}
        </Button>
      </View>
    </EventBottomBar>
  );
}

/** Le nombre d'invités choisis, puis : changer leur réponse, les exporter, les supprimer. */
function SelectionBar({ event, selection }: { event: PlannedEvent; selection: GuestSelection }) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const guests = useEventGuests(event.id).data;
  // Seulement des invités encore dans la liste, dans l'ordre des noms.
  const selected = useMemo(
    () =>
      sortGuests(
        (guests ?? []).filter((g) => selection.ids.has(g.id)),
        'name',
      ),
    [guests, selection.ids],
  );
  const [open, setOpen] = useState<'reply' | 'delete' | null>(null);
  const setStatus = useSetEventGuestsStatus(event.id);
  const remove = useDeleteEventGuests(event.id);
  const { exportGuests, exporting } = useExportGuests(event);

  const count = selected.length;
  const none = count === 0;
  const names = selected.slice(0, NAMES_SHOWN).map(guestFullName).join(', ');
  const others = count - NAMES_SHOWN;

  function close() {
    setOpen(null);
    // Une erreur affichée ne doit pas revenir à la prochaine ouverture.
    setStatus.reset();
    remove.reset();
  }

  function changeReply(status: EventGuestStatus) {
    setStatus.mutate(
      { guestIds: selected.map((g) => g.id), status },
      {
        onSuccess: () => {
          close();
          toast({
            title: t('events.guestList.repliesSaved'),
            description: t('events.guestList.repliesSavedHint', {
              count,
              status: t(`events.guestList.statuses.${status}`),
            }),
          });
        },
      },
    );
  }

  function confirmDelete() {
    remove.mutate(
      selected.map((g) => g.id),
      {
        onSuccess: () => {
          selection.stop();
          toast({
            title: t('events.guestList.deletedMany', { count }),
            description: t('events.guestList.deletedManyHint'),
          });
        },
      },
    );
  }

  async function exportSelected() {
    if (await exportGuests(selected, { selection: true })) return;
    toast({
      tone: 'info',
      title: t('events.guestList.exportFailed'),
      description: t('events.guestList.exportFailedHint'),
    });
  }

  return (
    <EventBottomBar>
      <View className="flex-1 gap-2">
        <View className="flex-row items-center gap-2">
          <Text weight="bold" className="flex-1" accessibilityLiveRegion="polite">
            {none ? t('events.guestList.selectHint') : t('events.guestList.selected', { count })}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('events.guestList.cancelSelection')}
            onPress={selection.stop}
            className="h-11 w-11 items-center justify-center rounded-full active:bg-muted"
          >
            <X size={20} color={colors.foreground} />
          </Pressable>
        </View>
        <View className="flex-row items-center gap-2">
          <Button
            size="md"
            className="flex-1 px-3"
            disabled={none}
            accessibilityLabel={t('events.guestList.changeReply')}
            onPress={() => setOpen('reply')}
          >
            {t('events.guestList.reply')}
          </Button>
          <Button
            variant="outline"
            size="md"
            className="px-4"
            disabled={none}
            loading={exporting}
            accessibilityLabel={t('events.guestList.exportSelection')}
            onPress={() => void exportSelected()}
          >
            <Download size={20} color={colors.primary} />
          </Button>
          <Button
            variant="destructive"
            size="md"
            className="flex-1 px-3"
            disabled={none}
            onPress={() => setOpen('delete')}
          >
            {t('events.guestList.deleteConfirm')}
          </Button>
        </View>
      </View>

      <BottomSheet
        visible={open === 'reply'}
        onClose={close}
        title={t('events.guestList.changeReply')}
        closeLabel={t('events.guestList.close')}
      >
        <Text tone="muted">{t('events.guestList.changeReplyFor', { count })}</Text>
        <GuestStatusPicker value={null} disabled={setStatus.isPending} onChange={changeReply} />
        {setStatus.isError ? (
          <Text size="sm" tone="destructive" accessibilityRole="alert">
            {t('events.guestList.replyFailed', { reason: apiError(setStatus.error) })}
          </Text>
        ) : null}
      </BottomSheet>
      <ConfirmModal
        visible={open === 'delete'}
        onCancel={close}
        onConfirm={confirmDelete}
        icon={Trash2}
        title={t('events.guestList.deleteManyTitle', { count })}
        message={t('events.guestList.deleteManyMessage', {
          names:
            others > 0 ? `${names} ${t('events.guestList.andMore', { count: others })}` : names,
        })}
        note={
          selected.some((g) => g.companions + g.children > 0)
            ? t('events.guestList.deleteManyParty')
            : undefined
        }
        confirmLabel={t('events.guestList.deleteConfirm')}
        pending={remove.isPending}
        error={
          remove.isError
            ? t('events.guestList.deleteFailed', { reason: apiError(remove.error) })
            : null
        }
      />
    </EventBottomBar>
  );
}
