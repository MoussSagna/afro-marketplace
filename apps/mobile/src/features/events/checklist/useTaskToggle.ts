import { useToggleEventTask, type ChecklistItem } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useErrorText } from '@/i18n/useErrorText';
import { toast } from '@/stores/toasts';
import { useChecklistText } from './useChecklistText';

/** Cocher ou décocher une tâche (l'onglet et « À faire bientôt »), avec « Annuler » dans le message. */
export function useTaskToggle(eventId: string) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const { taskName } = useChecklistText();
  const toggle = useToggleEventTask(eventId);

  return ({ task }: ChecklistItem, done: boolean) => {
    const save = (next: boolean) =>
      toggle.mutate(
        { taskId: task.id, done: next },
        {
          onError: (error) =>
            toast({
              tone: 'info',
              title: t('events.checklist.toggleError'),
              description: apiError(error),
            }),
        },
      );
    save(done);
    toast({
      title: t(done ? 'events.checklist.doneToast' : 'events.checklist.undoneToast'),
      description: taskName(task),
      action: { label: t('events.checklist.undo'), onPress: () => save(!done) },
    });
  };
}
