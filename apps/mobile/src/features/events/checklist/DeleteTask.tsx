import { useDeleteEventTask, type EventTask } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { useErrorText } from '@/i18n/useErrorText';
import { toast } from '@/stores/toasts';
import { useChecklistText } from './useChecklistText';

/** La confirmation avant de retirer une tâche, dans le même panneau (comme pour une dépense). */
export function DeleteTask({
  eventId,
  task,
  onCancel,
  onDeleted,
}: {
  eventId: string;
  task: EventTask;
  onCancel(): void;
  onDeleted(): void;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const { taskName } = useChecklistText();
  const remove = useDeleteEventTask(eventId);

  async function confirm() {
    try {
      await remove.mutateAsync(task.id);
    } catch {
      return; // L'erreur s'affiche dans le panneau (`remove.error`).
    }
    onDeleted();
    toast({ title: t('events.checklist.deleted') });
  }

  return (
    <>
      <Text>{t('events.checklist.deleteMessage', { name: taskName(task) })}</Text>
      <FormAlert message={remove.isError ? apiError(remove.error) : null} />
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
          {t('events.checklist.deleteConfirm')}
        </Button>
      </View>
    </>
  );
}
