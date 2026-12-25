import {
  ApiError,
  EVENT_TASKS_MAX,
  summarizeEventChecklist,
  useAddEventTask,
  useDeleteEventTask,
  useToggleEventTask,
  useUpdateEventTask,
  type Category,
  type ChecklistItem,
  type EventChecklist,
  type EventTask,
  type PlannedEvent,
} from '@afro/common';
import { ListChecks, PartyPopper, Plus, Sparkles, Trash2, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { toast } from '@/stores/toasts';
import { groupTodo, taskAction, taskStatusLabel } from '../../lib/checklistDisplay';
import { plural, todayInParis } from '../../lib/eventDisplay';
import { EventPanel } from '../EventPanel';
import { ChecklistActionBar } from './ChecklistActionBar';
import { ChecklistProgress } from './ChecklistProgress';
import { TaskDetails } from './TaskDetails';
import { TaskForm } from './TaskForm';
import { TaskRow } from './TaskRow';

/** La fenêtre ouverte. `form` sans tâche : on en ajoute une. */
type Panel = { kind: 'task'; id: string } | { kind: 'form'; task?: EventTask } | null;

/** La checklist commencée : progression, tâches à faire par échéance, tâches faites. */
export function ChecklistView({
  event,
  checklist,
  categories,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  categories: Category[];
}) {
  const isPhone = useIsPhone();
  const today = todayInParis();
  const summary = summarizeEventChecklist(checklist, today);
  const [showDone, setShowDone] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [deleting, setDeleting] = useState<EventTask | null>(null);
  const toggle = useToggleEventTask(event.id);
  const add = useAddEventTask(event.id);
  const update = useUpdateEventTask(event.id);
  const remove = useDeleteEventTask(event.id);

  const close = () => setPanel(null);
  const shown = showDone ? summary.done : summary.todo;
  const opened =
    panel?.kind === 'task'
      ? [...summary.todo, ...summary.done].find((i) => i.task.id === panel.id)
      : undefined;
  const editing = panel?.kind === 'form' ? panel.task : undefined;
  const actionOf = ({ task }: ChecklistItem) => taskAction(task, event, categories);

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

  const rows = (items: readonly ChecklistItem[]) => (
    <ul className="divide-y border-t">
      {items.map((item) => (
        <TaskRow
          key={item.task.id}
          item={item}
          action={actionOf(item)}
          onToggle={(done) => toggleRow(item, done)}
          onOpen={() => setPanel({ kind: 'task', id: item.task.id })}
        />
      ))}
    </ul>
  );

  const full = summary.total >= EVENT_TASKS_MAX;
  const addButton = (
    <Button
      variant="cta"
      size="lg"
      className="h-12 w-full rounded-full text-base"
      disabled={full}
      title={full ? `${EVENT_TASKS_MAX} tâches maximum` : undefined}
      onClick={() => setPanel({ kind: 'form' })}
    >
      <Plus aria-hidden />
      Ajouter une tâche
    </Button>
  );

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div ref={listRef} className="flex min-w-0 flex-col gap-4">
        {summary.total === 0 ? (
          <Empty
            icon={ListChecks}
            title="Ta liste est vide"
            text="Ajoute ta première tâche : ce qu’il faut faire, pour quand, et qui s’en occupe."
          />
        ) : (
          <>
            <ChecklistProgress summary={summary} />
            <div role="group" aria-label="Filtrer les tâches" className="flex gap-2">
              {[
                { done: false, label: `À faire (${summary.todo.length})` },
                { done: true, label: `Faites (${summary.done.length})` },
              ].map(({ done, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={showDone === done}
                  onClick={() => setShowDone(done)}
                  className={cn(
                    'h-11 rounded-full border px-[18px] text-[15px] font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                    showDone === done
                      ? 'border-[#5a2410] bg-[#5a2410] text-primary-foreground'
                      : 'bg-card',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {shown.length === 0 &&
              (showDone ? (
                <Empty
                  icon={ListChecks}
                  title="Rien de coché pour l’instant"
                  text="Les tâches faites se rangent ici."
                />
              ) : (
                <Empty
                  icon={PartyPopper}
                  title="Tout est fait"
                  text="Il ne reste plus rien à faire."
                />
              ))}
            {showDone && shown.length > 0 && (
              <section
                aria-label="Tâches faites"
                className="overflow-hidden rounded-[20px] bg-card shadow-card [&>ul]:border-t-0"
              >
                {rows(shown)}
              </section>
            )}
            {!showDone &&
              groupTodo(summary.todo, today).map((group) => (
                <section
                  key={group.id}
                  aria-labelledby={`tasks-${group.id}`}
                  className="overflow-hidden rounded-[20px] bg-card shadow-card"
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5 md:px-[22px]">
                    <h2
                      id={`tasks-${group.id}`}
                      className={cn(
                        'font-sans text-lg font-extrabold',
                        group.late && 'text-warning',
                      )}
                    >
                      {group.title}
                    </h2>
                    <span className="text-sm text-muted-foreground">
                      {plural(group.items.length, 'tâche')}
                    </span>
                  </div>
                  {rows(group.items)}
                </section>
              ))}
          </>
        )}
      </div>
      <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
        {!isPhone && addButton}
        <p className="flex gap-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
          Certaines tâches se cochent toutes seules : un devis accepté chez un traiteur coche «
          Réserver le traiteur ».
        </p>
      </aside>
      {isPhone && <ChecklistActionBar>{addButton}</ChecklistActionBar>}

      <EventPanel
        open={!!opened}
        onOpenChange={(open) => !open && close()}
        title={opened?.task.label ?? ''}
        description={opened ? taskStatusLabel(opened, today) : ''}
      >
        {opened && (
          <TaskDetails
            item={opened}
            action={actionOf(opened)}
            onToggle={(done) => {
              close();
              setDone(opened, done);
            }}
            onEdit={() => setPanel({ kind: 'form', task: opened.task })}
            onDelete={() => {
              close();
              remove.reset();
              setDeleting(opened.task);
            }}
          />
        )}
      </EventPanel>

      <EventPanel
        open={panel?.kind === 'form'}
        onOpenChange={(open) => !open && close()}
        title={editing ? 'Modifier la tâche' : 'Ajouter une tâche'}
        description={editing ? editing.label : 'Pour ce qui n’est pas dans la liste.'}
      >
        <TaskForm
          task={editing}
          onCancel={close}
          onSubmit={async (input) => {
            if (editing) await update.mutateAsync({ taskId: editing.id, input });
            else {
              await add.mutateAsync(input);
              setShowDone(false);
            }
            close();
            toast({
              title: editing ? 'Tâche modifiée' : 'Tâche ajoutée',
              description: `« ${input.label} »`,
            });
          }}
        />
      </EventPanel>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        sheetOnPhone
        icon={Trash2}
        title="Retirer cette tâche ?"
        description={
          <>
            <strong className="text-foreground">« {deleting?.label} »</strong> ne sera plus dans ta
            checklist.
          </>
        }
        confirmLabel="Retirer"
        pending={remove.isPending}
        error={remove.isError ? 'La tâche n’a pas pu être retirée. Réessaie.' : null}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              toast({ title: 'Tâche retirée' });
            },
          })
        }
      />
    </div>
  );
}

function Empty({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-[20px] bg-card px-6 py-10 text-center shadow-card">
      <span className="flex size-12 items-center justify-center rounded-xl bg-muted text-primary">
        <Icon className="size-6" aria-hidden />
      </span>
      <h2 className="font-sans text-lg font-extrabold">{title}</h2>
      <p className="max-w-md text-muted-foreground">{text}</p>
    </div>
  );
}
