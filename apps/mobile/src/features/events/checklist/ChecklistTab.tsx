import { useEventChecklist, type Category, type PlannedEvent } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { QueryState } from '@/components/QueryState';
import { ChecklistStart } from './ChecklistStart';
import { ChecklistView } from './ChecklistView';
import type { ChecklistTargetTab } from './TaskDetails';
import type { ChecklistStartState } from './useChecklistStart';

/**
 * L'onglet « Checklist » de « Mon événement », comme sur le site : d'abord la liste proposée, puis les tâches à
 * faire. Les règles sont dans `rules/eventChecklist.ts` (@afro/common).
 */
export function ChecklistTab({
  event,
  categories,
  start,
  initialTaskId,
  adding,
  onAddingChange,
  onTab,
}: {
  event: PlannedEvent;
  categories: Category[];
  start: ChecklistStartState;
  initialTaskId?: string;
  /** « Ajouter une tâche » : le bouton est dans la barre du bas de l'écran. */
  adding: boolean;
  onAddingChange(adding: boolean): void;
  /** Une tâche qui se fait dans un autre onglet (invités, budget). */
  onTab(tab: ChecklistTargetTab): void;
}) {
  const { t } = useTranslation();
  const checklist = useEventChecklist(event.id);
  return (
    <QueryState
      isPending={checklist.isPending}
      // Une liste déjà affichée reste à l'écran si son rechargement échoue.
      isError={checklist.isError && !checklist.data}
      onRetry={() => void checklist.refetch()}
      loadingLabel={t('events.checklist.loading')}
    >
      {checklist.data?.started ? (
        <ChecklistView
          event={event}
          checklist={checklist.data}
          categories={categories}
          initialTaskId={initialTaskId}
          adding={adding}
          onAddingChange={onAddingChange}
          onTab={onTab}
        />
      ) : checklist.data ? (
        <ChecklistStart event={event} facts={checklist.data.facts} start={start} />
      ) : null}
    </QueryState>
  );
}
