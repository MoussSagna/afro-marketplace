import { useCategories, useEventChecklist, type PlannedEvent } from '@afro/common';
import { Skeleton } from '@/components/ui/skeleton';
import { ChecklistStart } from './ChecklistStart';
import { ChecklistView } from './ChecklistView';

/**
 * L'onglet « Checklist » de « Mon événement » (maquette validée le 25/12/2026) : d'abord la liste proposée, puis
 * les tâches à faire. Les règles sont dans `rules/eventChecklist.ts` (@afro/common).
 */
export function ChecklistTab({
  event,
  initialTaskId,
}: {
  event: PlannedEvent;
  initialTaskId?: string;
}) {
  const checklist = useEventChecklist(event.id);
  const categories = useCategories();

  if (checklist.isPending || categories.isPending) {
    return (
      <div role="status" aria-label="Chargement de la checklist" className="flex flex-col gap-5">
        <Skeleton className="h-40 rounded-[20px]" />
        <Skeleton className="h-80 rounded-[20px]" />
      </div>
    );
  }
  if (checklist.isError || categories.isError) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger ta checklist. Réessaie dans un instant.
      </p>
    );
  }
  return checklist.data.started ? (
    <ChecklistView
      event={event}
      checklist={checklist.data}
      categories={categories.data}
      initialTaskId={initialTaskId}
    />
  ) : (
    <ChecklistStart event={event} facts={checklist.data.facts} />
  );
}
