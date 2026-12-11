import {
  daysBetween,
  EVENT_PERIOD_LABELS,
  eventPeriod,
  formatPrice,
  type EventPeriod,
  type EventSummary,
} from '@afro/common';
import { CalendarDays, EllipsisVertical, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  budgetStepHref,
  daysUntilLabel,
  EVENT_TYPE_PHOTOS,
  formatEventDay,
  formatPercent,
  plural,
  TONE_CLASSES,
  type StatusTone,
} from '../lib/eventDisplay';
import { cardBudget, type CardBudget } from '../lib/eventList';

/** La pastille de période : du texte, jamais la couleur seule. */
const PERIOD_TONES: Record<EventPeriod, StatusTone> = {
  upcoming: 'warning',
  ongoing: 'success',
  past: 'closed',
};

const BAR_CLASSES = { progress: 'bg-cta', full: 'bg-success', over: 'bg-destructive' } as const;

/**
 * Une carte de « Mes événements » (maquette « 0. Mes événements » et « 5. … (ordinateur) ») : photo (à gauche
 * sur téléphone, en haut sur ordinateur), période, nom, date, ville, invités, et le budget.
 *
 * Toute la carte mène au détail : un lien « étiré » sur le titre (son `::after` couvre la carte), jamais un
 * bouton dans un lien. Le menu ⋮ et « Ajouter un budget » passent au-dessus.
 */
export function EventCard({
  summary,
  today,
  onDelete,
}: {
  summary: EventSummary;
  /** Le jour (`todayInParis()`), pour la période et « dans N jours ». */
  today: string;
  onDelete(): void;
}) {
  const { event } = summary;
  const period = eventPeriod(event.date, today);
  const budget = cardBudget(summary, today);
  const url = `/evenements/${event.id}`;

  return (
    <article
      data-testid="event-card"
      className="group relative flex gap-3.5 rounded-2xl border bg-card p-3 shadow-card transition-colors duration-200 focus-within:border-primary/25 hover:border-primary/25 motion-reduce:transition-none md:h-full md:flex-col md:gap-0 md:overflow-hidden md:p-0"
    >
      <img
        src={EVENT_TYPE_PHOTOS[event.type]}
        alt=""
        loading="lazy"
        className={cn(
          'h-[112px] w-[92px] shrink-0 rounded-xl object-cover md:h-[150px] md:w-full md:rounded-none',
          period === 'past' && 'opacity-70 saturate-50',
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-9 md:gap-2 md:p-4 md:pr-4">
        <span
          className={cn(
            'inline-flex h-6 w-fit items-center rounded-full px-2.5 text-[12.5px] font-semibold whitespace-nowrap md:absolute md:top-3 md:left-3 md:h-7 md:px-3 md:text-[13px] md:shadow-card',
            TONE_CLASSES[PERIOD_TONES[period]],
          )}
        >
          {EVENT_PERIOD_LABELS[period]}
        </span>
        <h2 className="text-[17px] leading-tight font-bold md:text-[19px]">
          <Link
            to={url}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
          >
            {event.name}
          </Link>
        </h2>
        <ul className="flex flex-col gap-1 text-[13.5px] text-muted-foreground md:text-[14.5px]">
          <li className="flex items-start gap-1.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <span>
              {formatEventDay(event.date)} ·{' '}
              <span className="whitespace-nowrap">
                {daysUntilLabel(daysBetween(today, event.date))}
              </span>
            </span>
          </li>
          <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
              {event.city}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="size-4 shrink-0 text-primary" aria-hidden />
              {plural(event.guestCount, 'invité')}
            </span>
          </li>
        </ul>
        <BudgetLine budget={budget} eventId={event.id} />
      </div>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Options de l'événement"
            className="absolute top-2 right-2 z-10 inline-flex size-10 items-center justify-center rounded-full text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring md:top-3 md:right-3 md:bg-background/90 md:shadow-card md:backdrop-blur-sm"
          >
            <EllipsisVertical className="size-5" aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44 rounded-xl p-1.5">
          <DropdownMenuItem asChild className="min-h-11 text-[15px]">
            <Link to={`${url}/modifier`}>
              <Pencil aria-hidden />
              Modifier
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="min-h-11 text-[15px]"
            onSelect={onDelete}
          >
            <Trash2 aria-hidden />
            Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </article>
  );
}

function BudgetLine({ budget, eventId }: { budget: CardBudget; eventId: string }) {
  switch (budget.kind) {
    case 'none':
      return null;
    case 'final':
      return (
        <p className="mt-1 text-[13.5px] md:mt-auto md:pt-1">
          Budget final : <b className="tabular-nums">{formatPrice(budget.committed)}</b>
        </p>
      );
    case 'add':
      return (
        <Link
          to={budgetStepHref(eventId)}
          className="relative z-10 mt-1 inline-flex w-fit items-center gap-1 rounded-sm text-[13.5px] font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring md:mt-auto"
        >
          <Plus className="size-4" aria-hidden />
          Ajouter un budget
        </Link>
      );
    case 'bar': {
      const { total, committed, percent, tone } = budget;
      return (
        <div className="mt-1 flex flex-col gap-1.5 md:mt-auto md:pt-1">
          <p className="flex items-baseline justify-between gap-2 text-[13px] md:text-[13.5px]">
            <span className="min-w-0">
              Budget :{' '}
              <b className="tabular-nums">
                {formatPrice(committed)} / {formatPrice(total)}
              </b>
            </span>
            <span
              className={cn(
                'shrink-0 font-semibold tabular-nums',
                tone === 'over' ? 'text-destructive' : tone === 'full' && 'text-success',
              )}
            >
              {tone === 'over' ? `Dépassé · ${formatPercent(percent)}` : formatPercent(percent)}
            </span>
          </p>
          <div
            role="progressbar"
            aria-label="Budget engagé"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(percent, 100)}
            aria-valuetext={
              tone === 'over' ? `${formatPercent(percent)}, budget dépassé` : formatPercent(percent)
            }
            data-tone={tone}
            className="h-2 overflow-hidden rounded-full bg-warning-muted"
          >
            <div
              className={cn('h-full rounded-full', BAR_CLASSES[tone])}
              style={{ width: `${Math.min(percent, 100)}%` }}
            />
          </div>
        </div>
      );
    }
  }
}
