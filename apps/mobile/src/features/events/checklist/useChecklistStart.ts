import {
  CHECKLIST_MOMENTS,
  buildChecklist,
  useStartEventChecklist,
  type ChecklistMoment,
  type PlannedEvent,
} from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { todayIso } from '@/lib/dates';
import { toast } from '@/stores/toasts';

/**
 * La liste proposée au départ et ce que le client prévoit. Tenu par l'écran de l'événement : « Utiliser cette liste »
 * est dans sa barre du bas, le reste dans l'onglet.
 */
export function useChecklistStart(event: PlannedEvent) {
  const { t } = useTranslation();
  const [moments, setMoments] = useState<ChecklistMoment[]>(() =>
    CHECKLIST_MOMENTS[event.type].filter((c) => c.selected).map((c) => c.id),
  );
  const start = useStartEventChecklist(event.id);
  const tasks = buildChecklist(event, moments, todayIso());
  return {
    moments,
    tasks,
    toggleMoment: (id: ChecklistMoment) =>
      setMoments((current) =>
        current.includes(id) ? current.filter((m) => m !== id) : [...current, id],
      ),
    pending: start.isPending,
    error: start.error,
    /** Avec la liste proposée, ou vide (`withTasks` à `false`) : l'écran vide dit alors quoi faire. */
    begin: (withTasks = true) =>
      start.mutate(
        { tasks: withTasks ? tasks : [] },
        { onSuccess: () => withTasks && toast({ title: t('events.checklist.ready') }) },
      ),
  };
}

export type ChecklistStartState = ReturnType<typeof useChecklistStart>;
