import {
  ApiError,
  CHECKLIST_MOMENTS,
  buildChecklist,
  offsetDate,
  taskAutoReason,
  useStartEventChecklist,
  type ChecklistMoment,
  type EventChecklistFacts,
  type PlannedEvent,
} from '@afro/common';
import {
  CalendarClock,
  Check,
  CircleCheck,
  Loader2,
  Mail,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { formatDayMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { toast } from '@/stores/toasts';
import { TASK_ICONS, offsetLabel } from '../../lib/checklistDisplay';
import { plural, todayInParis } from '../../lib/eventDisplay';
import { ChecklistActionBar } from './ChecklistActionBar';

type ProposedTask = ReturnType<typeof buildChecklist>[number];

/** Au départ : la liste proposée selon l'événement et ce qui est prévu, à prendre telle quelle ou à laisser. */
export function ChecklistStart({
  event,
  facts,
}: {
  event: PlannedEvent;
  facts: EventChecklistFacts;
}) {
  const isPhone = useIsPhone();
  const choices = CHECKLIST_MOMENTS[event.type];
  const [moments, setMoments] = useState<ChecklistMoment[]>(() =>
    choices.filter((c) => c.selected).map((c) => c.id),
  );
  const start = useStartEventChecklist(event.id);
  const tasks = buildChecklist(event, moments, todayInParis());

  const toggle = (id: ChecklistMoment) =>
    setMoments((current) =>
      current.includes(id) ? current.filter((m) => m !== id) : [...current, id],
    );
  const begin = (withTasks: boolean) =>
    start.mutate(
      { tasks: withTasks ? tasks : [] },
      { onSuccess: () => withTasks && toast({ title: 'Ta checklist est prête' }) },
    );

  const useList = (
    <Button
      variant="cta"
      size="lg"
      className="h-12 w-full rounded-full text-base"
      disabled={start.isPending}
      onClick={() => begin(true)}
    >
      {start.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
      Utiliser cette liste
    </Button>
  );
  const emptyList = (
    <Button
      variant="ghost"
      size="lg"
      className="h-11 w-full rounded-full font-extrabold text-primary"
      disabled={start.isPending}
      onClick={() => begin(false)}
    >
      Partir d’une liste vide
    </Button>
  );
  const error = start.isError && (
    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-destructive">
      {start.error instanceof ApiError && start.error.status < 500
        ? start.error.message
        : 'Ta checklist n’a pas pu être créée. Vérifie ta connexion et réessaie.'}
    </p>
  );

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-5">
        {choices.length > 0 && (
          <section
            aria-labelledby="moments-title"
            className="rounded-[20px] bg-card p-[18px] shadow-card md:p-6"
          >
            <h2 id="moments-title" className="font-sans text-[21px] font-extrabold">
              Qu’est-ce que tu prévois ?
            </h2>
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              On te prépare une liste adaptée, avec une date conseillée pour chaque tâche. Tu
              pourras tout changer.
            </p>
            <div
              role="group"
              aria-labelledby="moments-title"
              className="mt-3.5 flex flex-wrap gap-2"
            >
              {choices.map(({ id, label }) => {
                const on = moments.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(id)}
                    className={cn(
                      'h-11 rounded-full border px-4 text-[15px] font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                      on ? 'border-[#5a2410] bg-[#5a2410] text-primary-foreground' : 'bg-card',
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </section>
        )}
        <section
          aria-labelledby="proposal-title"
          className="rounded-[20px] bg-card px-[18px] pt-[18px] shadow-card md:px-6 md:pt-6"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="proposal-title" className="font-sans text-lg font-extrabold">
              Ta checklist
            </h2>
            <span aria-live="polite" className="text-[15px] font-extrabold">
              {plural(tasks.length, 'tâche')}
            </span>
          </div>
          {choices.length === 0 && (
            <p className="mt-1 text-[15px] text-muted-foreground">
              Une liste de départ, avec une date conseillée pour chaque tâche. Tu pourras tout
              changer.
            </p>
          )}
          <div className="mt-3.5 md:columns-2 md:gap-10">
            {groupByMoment(tasks).map((group) => (
              <div key={group.title} className="break-inside-avoid pb-[18px]">
                <h3 className="pb-1 font-sans text-base font-extrabold text-primary">
                  {group.title}{' '}
                  {group.offset && (
                    <span className="text-[13.5px] font-semibold text-muted-foreground">
                      le {formatDayMonth(offsetDate(event.date, group.offset))}
                    </span>
                  )}
                </h3>
                <ul>
                  {group.tasks.map((task) => (
                    <ProposedRow
                      key={task.templateKey}
                      task={task}
                      done={taskAutoReason(task, facts) !== null}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        {isPhone && error}
        {isPhone && emptyList}
      </div>
      <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
        {!isPhone && (
          <div className="flex flex-col gap-2 rounded-[20px] bg-card p-[18px] shadow-card">
            {error}
            {useList}
            {emptyList}
          </div>
        )}
        <HowItWorks date={event.date} />
      </aside>
      {isPhone && <ChecklistActionBar>{useList}</ChecklistActionBar>}
    </div>
  );
}

/** Les tâches déjà rangées par date, regroupées sous leur délai (« 3 mois avant »). */
function groupByMoment(tasks: readonly ProposedTask[]) {
  const groups: { title: string; offset?: string; tasks: ProposedTask[] }[] = [];
  for (const task of tasks) {
    const offset = task.dueOn ? task.offset : undefined;
    const title = offset ? offsetLabel(offset) : 'Dès que possible';
    const last = groups.at(-1);
    if (last?.title === title) last.tasks.push(task);
    else groups.push({ title, offset, tasks: [task] });
  }
  return groups;
}

function ProposedRow({ task, done }: { task: ProposedTask; done: boolean }) {
  const Icon = done ? CircleCheck : TASK_ICONS[task.templateKey];
  return (
    <li className="flex items-center gap-3 py-1.5 text-[15px] leading-snug">
      <Icon
        aria-hidden
        className={cn('size-[18px] shrink-0', done ? 'text-success' : 'text-primary')}
      />
      <span className="flex-1">{task.label}</span>
      {done && (
        <span className="rounded-full bg-success-muted px-2.5 py-0.5 text-[13px] font-bold text-success">
          Déjà fait
        </span>
      )}
    </li>
  );
}

function HowItWorks({ date }: { date: string }) {
  const steps: { icon: LucideIcon; text: string }[] = [
    {
      icon: CalendarClock,
      text: `Les dates sont calculées à partir du ${formatDayMonth(date)}`,
    },
    { icon: Sparkles, text: 'Ce que tu fais sur Wenzee se coche tout seul' },
    { icon: Mail, text: 'Le lundi, tu reçois ce qui est à faire par e-mail' },
  ];
  return (
    <section aria-labelledby="how-title" className="rounded-[20px] bg-card p-5 shadow-card">
      <h2 id="how-title" className="font-sans text-lg font-extrabold">
        Comment ça marche
      </h2>
      <ul className="mt-3.5 flex flex-col gap-3.5">
        {steps.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-[15px]">
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
            >
              <Icon className="size-5" />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
