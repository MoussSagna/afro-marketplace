import type { ChecklistItem } from '@afro/common';
import { Check, ChevronRight, Search, Send, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { autoReasonLabel, taskDateLabel, type TaskAction } from '../../lib/checklistDisplay';
import { OPENED_FROM_PAGE } from '../../lib/eventDisplay';

/** Une tâche : la case à cocher, son nom (ouvre sa fenêtre) et ce que l'on peut faire tout de suite. */
export function TaskRow({
  item,
  action,
  onToggle,
  onOpen,
}: {
  item: ChecklistItem;
  action: TaskAction | null;
  onToggle(done: boolean): void;
  onOpen(): void;
}) {
  const isPhone = useIsPhone();
  const { task, done, auto, timing } = item;
  const late = timing === 'late' && !done;
  const details = [
    done ? !auto && 'Cochée par toi' : taskDateLabel(item),
    !done && task.assignee,
    !task.templateKey && 'Ajoutée par toi',
  ].filter(Boolean);
  // Téléphone : le bouton ne tient que sous une tâche en retard ; pour les autres, il est dans la fenêtre.
  const showAction = action && !done && (!isPhone || late);
  const ActionIcon =
    action?.kind === 'find' ? Search : task.templateKey === 'invitations' ? Send : null;

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-2.5 md:flex-nowrap md:px-[22px]">
      <label className="relative -my-1 -ml-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          checked={done}
          data-task={task.id}
          aria-label={task.label}
          onChange={(e) => onToggle(e.target.checked)}
          className="peer size-[26px] cursor-pointer appearance-none rounded-[9px] border-2 border-muted-foreground bg-card outline-none checked:border-success checked:bg-success focus-visible:ring-[3px] focus-visible:ring-ring"
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute size-4 text-primary-foreground opacity-0 peer-checked:opacity-100"
        />
      </label>
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg text-left outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <span
            className={cn(
              'block text-[15.5px] leading-snug font-bold',
              done && 'text-muted-foreground line-through',
            )}
          >
            {task.label}
          </span>
          {auto && (
            <span className="flex items-center gap-1.5 text-sm font-bold text-success">
              <Sparkles className="size-3.5 shrink-0" aria-hidden />
              {autoReasonLabel(auto)}
            </span>
          )}
          {details.length > 0 && (
            <span
              className={cn(
                'block text-sm',
                late ? 'font-bold text-warning' : 'text-muted-foreground',
              )}
            >
              {details.join(' · ')}
            </span>
          )}
        </span>
        <ChevronRight
          className="size-[18px] shrink-0 text-muted-foreground md:hidden"
          aria-hidden
        />
      </button>
      {showAction && (
        <Button
          asChild
          variant={late ? 'default' : 'outline'}
          className="h-11 rounded-full px-4 text-[14.5px] font-bold max-md:w-full"
        >
          <Link
            to={action.href}
            state={OPENED_FROM_PAGE}
            aria-label={`${action.short} : ${task.label}`}
          >
            {ActionIcon && <ActionIcon aria-hidden />}
            {action.short}
          </Link>
        </Button>
      )}
    </li>
  );
}
