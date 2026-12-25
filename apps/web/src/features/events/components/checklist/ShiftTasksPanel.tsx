import { ApiError, useMoveEventTasks, type TaskShift } from '@afro/common';
import { ArrowRight, CalendarClock, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDayMonth, formatDayMonthYear } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { plural } from '../../lib/eventDisplay';
import { EventPanel } from '../EventPanel';

/** Combien de tâches sont montrées en exemple. */
const EXAMPLES = 3;
const dayLabel = (day: string | null | undefined) =>
  day ? formatDayMonth(day) : 'Dès que possible';

/** « Décaler aussi tes tâches ? » : proposé une fois la nouvelle date de l'événement enregistrée. */
export function ShiftTasksPanel({
  eventId,
  shift,
  from,
  to,
  onClose,
}: {
  eventId: string;
  shift: TaskShift;
  /** L'ancienne et la nouvelle date de l'événement. */
  from: string;
  to: string;
  /** `true` : tâches décalées (le message est déjà affiché) ; `false` : dates gardées. */
  onClose(moved: boolean): void;
}) {
  const move = useMoveEventTasks(eventId);
  const todo = shift.moves.filter((m) => !m.done);
  const others = todo.length - EXAMPLES;

  const confirm = () =>
    move.mutate(
      { moves: shift.moves.map(({ task, dueOn }) => ({ taskId: task.id, dueOn })) },
      {
        onSuccess: () => {
          toast({
            title: todo.length > 1 ? 'Tâches décalées' : 'Tâche décalée',
            description: 'Ta checklist suit la nouvelle date.',
          });
          onClose(true);
        },
      },
    );

  return (
    <EventPanel
      open
      onOpenChange={(open) => !open && !move.isPending && onClose(false)}
      title="Décaler aussi tes tâches ?"
      description={`C’est enregistré : ton événement passe du ${formatDayMonth(from)} au ${formatDayMonthYear(to)}.`}
    >
      <div className="flex flex-col gap-[18px]">
        <div className="text-[15px]">
          <ul className="divide-y border-y">
            {todo.slice(0, EXAMPLES).map(({ task, dueOn }) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 py-2.5"
              >
                <b className="[overflow-wrap:anywhere]">{task.label}</b>
                <span className="inline-flex items-center gap-2 text-muted-foreground">
                  {dayLabel(task.dueOn)}
                  <ArrowRight className="size-[15px]" aria-hidden />
                  <span className="sr-only">devient</span>
                  <b className="text-foreground">{dayLabel(dueOn)}</b>
                </span>
              </li>
            ))}
          </ul>
          {others > 0 && (
            <p className="mt-2.5 text-muted-foreground">
              et {plural(others, 'autre tâche', 'autres tâches')}
            </p>
          )}
        </div>
        {shift.kept.length > 0 && (
          <p className="flex gap-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              On ne touche pas {shift.kept.length > 1 ? 'aux dates' : 'à la date'} que tu as{' '}
              {shift.kept.length > 1 ? 'choisies' : 'choisie'} toi-même :{' '}
              {`«\u00a0${shift.kept[0]!.label}\u00a0»`}
              {shift.kept.length > 1 && ` et ${plural(shift.kept.length - 1, 'autre')}`}.
            </span>
          </p>
        )}
        {move.isError && (
          <p
            role="alert"
            className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
          >
            {move.error instanceof ApiError && move.error.status < 500
              ? move.error.message
              : 'Tes tâches n’ont pas pu être décalées. Vérifie ta connexion et réessaie.'}
          </p>
        )}
        <div className="flex gap-2.5 max-md:flex-col-reverse md:justify-end">
          <Button
            variant="outline"
            size="lg"
            className="h-12 rounded-full bg-card px-5 font-bold"
            disabled={move.isPending}
            onClick={() => onClose(false)}
          >
            Garder les dates
          </Button>
          <Button
            variant="cta"
            size="lg"
            className="h-12 rounded-full text-base has-[>svg]:px-6"
            disabled={move.isPending}
            onClick={confirm}
          >
            {move.isPending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <CalendarClock aria-hidden />
            )}
            Décaler {plural(todo.length, 'tâche')}
          </Button>
        </div>
      </div>
    </EventPanel>
  );
}
