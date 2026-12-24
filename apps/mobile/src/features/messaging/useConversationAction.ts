import { selectionToastKey, useUpdateConversations, type ConversationAction } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useToastStore } from '@/stores/toasts';

/**
 * Lue, non lue, archiver, désarchiver, supprimer : un seul appel au serveur pour toutes les conversations, puis un
 * toast court (« 2 discussions archivées », ou l'erreur).
 */
export function useConversationAction() {
  const { t } = useTranslation();
  const mutation = useUpdateConversations();
  const showToast = useToastStore((s) => s.show);
  return {
    pending: mutation.isPending,
    run(
      action: ConversationAction,
      ids: string[],
      { onDone, onFailed }: { onDone(): void; onFailed?(): void },
    ) {
      mutation.mutate(
        { ids, action },
        {
          onSuccess: () => {
            showToast({
              title: t(`messages.selection.${selectionToastKey(action)}`, { count: ids.length }),
              duration: 3000,
            });
            onDone();
          },
          onError: () => {
            showToast({ title: t('messages.selection.error'), tone: 'info' });
            onFailed?.();
          },
        },
      );
    },
  };
}
