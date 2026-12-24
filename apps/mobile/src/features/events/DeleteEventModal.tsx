import { useDeleteEvent, useRestoreEvent, type PlannedEvent } from '@afro/common';
import { TriangleAlert } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ConfirmModal } from '@/components/ConfirmModal';
import { toast } from '@/stores/toasts';

/**
 * Supprimer un événement : confirmation, puis « Annuler » dans le message (restauration). Partagé par
 * « Mon événement » et « Mes événements ». `event` : l'événement à supprimer, ou `null` (fenêtre fermée).
 */
export function DeleteEventModal({
  event,
  onClose,
  onDeleted,
}: {
  event: Pick<PlannedEvent, 'id' | 'name'> | null;
  onClose(): void;
  onDeleted?(): void;
}) {
  const { t } = useTranslation();
  const del = useDeleteEvent();
  const restore = useRestoreEvent();

  function confirm() {
    if (!event) return;
    const { id, name } = event;
    del.mutate(id, {
      onSuccess: () => {
        onClose();
        onDeleted?.();
        toast({
          title: t('events.detail.deleted'),
          description: t('events.detail.deletedHint'),
          action: {
            label: t('events.detail.undo'),
            // L'écran n'est peut-être plus affiché : `mutateAsync`, pas un `onSuccess` de `mutate`.
            onPress: () =>
              void restore
                .mutateAsync(id)
                .then(() =>
                  toast({
                    title: t('events.detail.restored'),
                    description: t('events.detail.restoredHint', { name }),
                  }),
                )
                .catch(() => toast({ tone: 'info', title: t('events.detail.restoreFailed') })),
          },
        });
      },
    });
  }

  return (
    <ConfirmModal
      visible={event !== null}
      onCancel={() => {
        // Une erreur affichée ne doit pas revenir au prochain événement.
        del.reset();
        onClose();
      }}
      onConfirm={confirm}
      icon={TriangleAlert}
      tone="warning"
      title={t('events.detail.deleteTitle')}
      message={t('events.detail.deleteMessage', { name: event?.name ?? '' })}
      confirmLabel={t('events.detail.deleteConfirm')}
      pending={del.isPending}
      error={del.isError ? t('events.detail.deleteError') : null}
    />
  );
}
