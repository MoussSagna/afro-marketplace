import type { ChecklistItem } from '@afro/common';
import {
  CalendarDays,
  Check,
  Megaphone,
  Search,
  Sparkles,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { formatDayMonth } from '@/lib/dates';
import { autoTickHint, offsetLabel, type TaskAction } from '../../lib/checklistDisplay';
import { OPENED_FROM_PAGE } from '../../lib/eventDisplay';

/** La fenêtre d'une tâche : agir (chercher, publier un besoin), changer sa date ou qui s'en occupe, la cocher. */
export function TaskDetails({
  item,
  action,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: ChecklistItem;
  action: TaskAction | null;
  onToggle(done: boolean): void;
  onEdit(): void;
  onDelete(): void;
}) {
  const { task, done } = item;
  const hint = done ? null : autoTickHint(task);
  const when = [
    task.dueOn ? formatDayMonth(task.dueOn) : task.offset ? 'Dès que possible' : 'Sans date',
    task.offset && offsetLabel(task.offset),
  ];
  return (
    <div className="flex flex-col gap-[18px]">
      {action && !done && (
        <div className="flex flex-wrap gap-2.5">
          <Button asChild className="h-12 flex-1 basis-52 rounded-full text-[15px] font-bold">
            <Link to={action.href} state={OPENED_FROM_PAGE}>
              {action.kind === 'find' && <Search aria-hidden />}
              {action.long}
            </Link>
          </Button>
          {action.publishHref && (
            <Button
              asChild
              variant="outline"
              className="h-12 flex-1 basis-44 rounded-full bg-card text-[15px] font-bold"
            >
              <Link to={action.publishHref} state={OPENED_FROM_PAGE}>
                <Megaphone aria-hidden />
                Publier un besoin
              </Link>
            </Button>
          )}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Detail
          icon={CalendarDays}
          label={task.dueOn ? 'À faire avant le' : 'Quand'}
          value={when.filter(Boolean).join(' · ')}
          change={task.dueOn ? 'Reporter' : 'Choisir'}
          changeLabel="Changer la date"
          onChange={onEdit}
        />
        <Detail
          icon={UserRound}
          label="Qui s’en occupe"
          value={task.assignee ?? 'Personne pour l’instant'}
          change={task.assignee ? 'Changer' : 'Ajouter'}
          changeLabel="Changer qui s’en occupe"
          onChange={onEdit}
        />
      </div>
      {hint && (
        <p className="flex gap-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
          {hint}
        </p>
      )}
      <div className="flex gap-2.5 max-md:flex-col-reverse md:justify-end">
        <Button
          variant="ghost"
          size="lg"
          className="h-12 rounded-full font-extrabold text-primary"
          onClick={onDelete}
        >
          Pas besoin de cette tâche
        </Button>
        <Button
          variant={done ? 'outline' : 'cta'}
          size="lg"
          className="h-12 rounded-full text-base has-[>svg]:px-6"
          onClick={() => onToggle(!done)}
        >
          {!done && <Check aria-hidden />}
          {done ? 'Remettre à faire' : 'C’est fait'}
        </Button>
      </div>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
  change,
  changeLabel,
  onChange,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  change: string;
  /** Lu à la suite du bouton : « Changer » seul ne dit pas quoi. */
  changeLabel: string;
  onChange(): void;
}) {
  return (
    <div className="flex min-h-12 items-center gap-3">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
      >
        <Icon className="size-5" />
      </span>
      <p className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="block text-sm text-muted-foreground">{label}</span>
        <b className="text-[15.5px]">{value}</b>
      </p>
      <Button
        variant="ghost"
        className="h-11 rounded-full px-3 font-extrabold text-primary"
        onClick={onChange}
      >
        {change}
        <span className="sr-only"> ({changeLabel.toLowerCase()})</span>
      </Button>
    </div>
  );
}
