import {
  summarizeEventChecklist,
  type Category,
  type EventChecklist,
  type PlannedEvent,
} from '@afro/common';
import { ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { taskAction } from '../../lib/checklistDisplay';
import { plural, todayInParis } from '../../lib/eventDisplay';
import { ChecklistRing } from './ChecklistRing';
import { TaskRow } from './TaskRow';
import { useTaskToggling } from './useTaskToggling';

/** Combien de tâches dans la « Vue d'ensemble » (le reste : « Tout voir »). */
const OVERVIEW_TASKS = 3;

/** « À faire bientôt » (« Vue d'ensemble ») : la progression et les prochaines tâches, à cocher sur place. */
export function UpcomingTasksCard({
  event,
  checklist,
  categories,
  onShowChecklist,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  categories: Category[];
  /** Ouvre l'onglet « Checklist », sur une tâche si on la donne. */
  onShowChecklist(taskId?: string): void;
}) {
  const isPhone = useIsPhone();
  const today = todayInParis();
  const summary = summarizeEventChecklist(checklist, today);
  const next = summary.todo.slice(0, OVERVIEW_TASKS);
  const { listRef, toggleRow } = useTaskToggling(event.id, next);

  if (!checklist.started) {
    // Un événement passé n'a plus rien à préparer.
    return event.date < today ? null : <StartInvite onStart={() => onShowChecklist()} />;
  }
  if (summary.total === 0) return null;

  const showAll = (
    <Button
      variant="outline"
      className="h-11 rounded-full px-5 font-bold max-md:w-full"
      onClick={() => onShowChecklist()}
    >
      Tout voir
      <span className="sr-only"> : ma checklist</span>
    </Button>
  );
  return (
    <section
      aria-labelledby="upcoming-title"
      className="overflow-hidden rounded-[20px] bg-card shadow-card"
    >
      <div className="flex items-center gap-4 p-4 md:px-[22px] md:py-5">
        <ChecklistRing percent={summary.percent} size={96} />
        <div className="flex-1">
          <h2 id="upcoming-title" className="font-sans text-lg font-extrabold">
            {next.length > 0 ? 'À faire bientôt' : 'Tout est fait'}
          </h2>
          <p className="text-[14.5px] text-muted-foreground">
            {plural(summary.done.length, 'tâche faite', 'tâches faites')} sur {summary.total}
          </p>
        </div>
        {!isPhone && showAll}
      </div>
      <div ref={listRef}>
        {next.length > 0 && (
          <ul className="divide-y border-t">
            {next.map((item) => (
              <TaskRow
                key={item.task.id}
                item={item}
                action={taskAction(item.task, event, categories)}
                onToggle={(done) => toggleRow(item, done)}
                onOpen={() => onShowChecklist(item.task.id)}
              />
            ))}
          </ul>
        )}
      </div>
      {isPhone && <div className="border-t px-4 py-3">{showAll}</div>}
    </section>
  );
}

/** Tant que la checklist n'est pas commencée : elle existe, et une liste est déjà prête. */
function StartInvite({ onStart }: { onStart(): void }) {
  return (
    <section
      aria-labelledby="upcoming-title"
      className="flex flex-wrap items-center gap-4 rounded-[20px] bg-card p-4 shadow-card md:px-[22px] md:py-5"
    >
      <span
        aria-hidden
        className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
      >
        <ListChecks className="size-6" />
      </span>
      <div className="min-w-0 flex-1 basis-48">
        <h2 id="upcoming-title" className="font-sans text-lg font-extrabold">
          Ta checklist t’attend
        </h2>
        <p className="text-[14.5px] text-muted-foreground">
          Ce qu’il faut faire et pour quand, déjà préparé pour ton événement.
        </p>
      </div>
      <Button
        variant="outline"
        className="h-11 rounded-full px-5 font-bold max-md:w-full"
        onClick={onStart}
      >
        Voir la liste
      </Button>
    </section>
  );
}
