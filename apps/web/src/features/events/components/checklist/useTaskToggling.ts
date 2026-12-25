import { ApiError, useToggleEventTask, type ChecklistItem } from '@afro/common';
import { useEffect, useRef } from 'react';
import { toast } from '@/stores/toasts';

/**
 * Cocher une tâche d'une liste affichée (`shown`) : message avec « Annuler », et focus gardé dans la liste
 * (`listRef`, à poser sur son conteneur).
 */
export function useTaskToggling(eventId: string, shown: readonly ChecklistItem[]) {
  const toggle = useToggleEventTask(eventId);

  // Une tâche cochée quitte la liste, avec le focus du clavier : on le pose sur la case voisine.
  const listRef = useRef<HTMLDivElement>(null);
  const leaving = useRef<{ id: string; neighbor?: string } | null>(null);
  useEffect(() => {
    const left = leaving.current;
    if (!left || shown.some((i) => i.task.id === left.id)) return;
    leaving.current = null;
    const target = left.neighbor ? `[data-task="${left.neighbor}"]` : 'button[aria-pressed="true"]';
    listRef.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
  }, [shown]);

  function setDone({ task }: ChecklistItem, done: boolean) {
    const onError = (error: unknown) =>
      toast({
        tone: 'info',
        title: 'La tâche n’a pas pu être enregistrée',
        description: error instanceof ApiError && error.status < 500 ? error.message : 'Réessaie.',
      });
    toggle.mutate({ taskId: task.id, done }, { onError });
    toast({
      title: done ? 'C’est fait' : 'Remise à faire',
      description: `« ${task.label} »`,
      action: {
        label: 'Annuler',
        onClick: () => toggle.mutate({ taskId: task.id, done: !done }, { onError }),
      },
    });
  }

  function toggleRow(item: ChecklistItem, done: boolean) {
    const index = shown.indexOf(item);
    leaving.current = {
      id: item.task.id,
      neighbor: (shown[index + 1] ?? shown[index - 1])?.task.id,
    };
    setDone(item, done);
  }

  return { listRef, setDone, toggleRow };
}
