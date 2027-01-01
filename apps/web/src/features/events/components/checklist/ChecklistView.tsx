import {
  EVENT_TASKS_MAX,
  groupTodo,
  summarizeEventChecklist,
  useAddEventTask,
  useDeleteEventTask,
  useUpdateEventTask,
  type Category,
  type ChecklistItem,
  type EventChecklist,
  type EventTask,
  type PlannedEvent,
} from '@afro/common';
import {
  ListChecks,
  Mail,
  PartyPopper,
  Plus,
  Sparkles,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { useSessionStore } from '@/stores/session';
import { toast } from '@/stores/toasts';
import { groupTitle, taskAction, taskStatusLabel } from '../../lib/checklistDisplay';
import { plural, todayInParis } from '../../lib/eventDisplay';
import { EventPanel } from '../EventPanel';
import { ChecklistActionBar } from './ChecklistActionBar';
import { ChecklistProgress } from './ChecklistProgress';
import { ReminderSettings } from './ReminderSettings';
import { TaskDetails } from './TaskDetails';
import { TaskForm } from './TaskForm';
import { TaskRow } from './TaskRow';
import { useTaskToggling } from './useTaskToggling';

/** La fenêtre ouverte. `form` sans tâche : on en ajoute une. */
type Panel =
  { kind: 'task'; id: string } | { kind: 'form'; task?: EventTask } | { kind: 'reminder' } | null;

/** La checklist commencée : progression, tâches à faire par échéance, tâches faites. */
export function ChecklistView({
  event,
  checklist,
  categories,
  initialTaskId,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  categories: Category[];
  /** La tâche ouverte en arrivant (« À faire bientôt »). */
  initialTaskId?: string;
}) {
  const isPhone = useIsPhone();
  const user = useSessionStore((state) => state.user);
  const today = todayInParis();
  const summary = summarizeEventChecklist(checklist, today);
  const [showDone, setShowDone] = useState(false);
  const [panel, setPanel] = useState<Panel>(
    initialTaskId ? { kind: 'task', id: initialTaskId } : null,
  );
  const [deleting, setDeleting] = useState<EventTask | null>(null);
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

  const { listRef, setDone, toggleRow } = useTaskToggling(event.id, shown);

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
              groupTodo(summary.todo).map((group) => (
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
                        group.timing === 'late' && 'text-warning',
                      )}
                    >
                      {groupTitle(group, today)}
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
        <section
          aria-labelledby="reminder-title"
          className="flex flex-col gap-3.5 rounded-[20px] bg-card p-4 shadow-card md:p-5"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
            >
              <Mail className="size-5" />
            </span>
            <div>
              <h2 id="reminder-title" className="font-sans text-base font-extrabold">
                Rappel du lundi
              </h2>
              <p className="text-sm text-muted-foreground">
                Un seul e-mail par semaine, avec ce qui est à faire.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="lg"
            className="h-11 w-full rounded-full font-bold"
            onClick={() => setPanel({ kind: 'reminder' })}
          >
            Régler mes rappels
          </Button>
        </section>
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

      <EventPanel
        open={panel?.kind === 'reminder'}
        onOpenChange={(open) => !open && close()}
        title="Mes rappels"
        description="Voici l’e-mail que tu recevras."
      >
        {user && (
          <ReminderSettings
            user={user}
            event={event}
            checklist={checklist}
            onCancel={close}
            onSaved={(on) => {
              close();
              toast({ title: on ? 'Rappel du lundi activé' : 'Rappel du lundi coupé' });
            }}
          />
        )}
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
