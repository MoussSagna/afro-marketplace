import {
  EVENT_BUDGET_LABELS,
  PLANNED_EVENT_TYPE_LABELS,
  formatPrice,
  type EventSummary,
  type PlannedEvent,
} from '@afro/common';
import {
  CalendarDays,
  CircleCheck,
  CircleSlash,
  Lock,
  MapPin,
  SlidersHorizontal,
  TriangleAlert,
  Users,
  Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import {
  EVENT_TYPE_ICONS,
  EVENT_TYPE_PHOTOS,
  formatEventDay,
  plural,
} from '@/features/events/lib/eventDisplay';

/** « Sans événement » dans la liste des choix (les champs à remplir s'affichent alors). */
export const NO_EVENT = 'aucun';

/** « 500 – 900 € », « dès 500 € », « jusqu'à 900 € » (centimes). */
function budgetText(min?: number, max?: number): string {
  if (min !== undefined && max !== undefined) return `${formatPrice(min)} – ${formatPrice(max)}`;
  return min !== undefined ? `dès ${formatPrice(min)}` : `jusqu’à ${formatPrice(max!)}`;
}

/** La fourchette que voit le prestataire, si l'événement en a une. */
function budgetLabel(event: PlannedEvent): string | undefined {
  return event.budget && event.budget !== 'undecided'
    ? EVENT_BUDGET_LABELS[event.budget]
    : undefined;
}

/**
 * Le résumé de l'événement choisi (repris du bandeau de « Mon événement ») : rien à ressaisir.
 * Dessous : la disponibilité du prestataire ce jour-là et le rappel que seule la fourchette part.
 */
export function EventSummaryCard({
  event,
  providerName,
  availability,
  alreadyRequested,
  adjustment = {},
  onAdjust,
}: {
  event: PlannedEvent;
  providerName: string;
  /** `undefined` : pas encore connue. */
  availability?: 'free' | 'taken';
  /** La demande déjà en cours pour cet événement (on ne peut pas en envoyer une deuxième). */
  alreadyRequested?: { quoteRequestId?: string };
  /** Invités et budget changés pour cette demande seulement (« Ajuster pour ce prestataire »). */
  adjustment?: { guestCount?: number; budgetMin?: number; budgetMax?: number };
  onAdjust?: () => void;
}) {
  const TypeIcon = EVENT_TYPE_ICONS[event.type];
  const budget = budgetLabel(event);
  const adjusted = [
    adjustment.guestCount !== undefined && plural(adjustment.guestCount, 'invité'),
    (adjustment.budgetMin !== undefined || adjustment.budgetMax !== undefined) &&
      `budget ${budgetText(adjustment.budgetMin, adjustment.budgetMax)}`,
  ].filter((part): part is string => !!part);
  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="event-summary"
        className="relative overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_85%_30%,#e7a64a_0,#b8641f_30%,#5a2410_70%,#3d180b_100%)] px-4 py-4 text-primary-foreground sm:px-5"
      >
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          className="absolute -top-6 -right-6 size-40 opacity-20"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="40" cy="55" r="22" />
            <circle cx="62" cy="55" r="22" />
          </g>
        </svg>
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/20 px-3 py-1 text-[13px] font-extrabold">
          <TypeIcon className="size-3.5" aria-hidden />
          {PLANNED_EVENT_TYPE_LABELS[event.type]}
        </span>
        <p className="relative mt-2 text-[21px] leading-tight font-extrabold sm:text-[23px]">
          {event.name}
        </p>
        <ul className="relative mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13.5px] font-semibold sm:text-[14.5px]">
          <Fact icon={CalendarDays}>{formatEventDay(event.date)}</Fact>
          <Fact icon={MapPin}>
            {event.city} ({event.postalCode})
          </Fact>
          <Fact icon={Users}>{plural(event.guestCount, 'invité')} prévus</Fact>
          {budget && (
            <Fact icon={Wallet} className="max-sm:col-span-2">
              Budget {budget}
            </Fact>
          )}
        </ul>
      </div>

      {alreadyRequested ? (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl bg-warning-muted px-3.5 py-2.5 text-[14.5px] font-bold text-warning"
        >
          <TriangleAlert className="mt-0.5 size-[18px] shrink-0" aria-hidden />
          <span>
            Tu as déjà une demande en cours auprès de {providerName} pour cet événement.{' '}
            {alreadyRequested.quoteRequestId && (
              <Link
                to={`/espace/demandes/${alreadyRequested.quoteRequestId}`}
                className="underline"
              >
                Voir la demande
              </Link>
            )}
          </span>
        </p>
      ) : availability === 'taken' ? (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl bg-warning-muted px-3.5 py-2.5 text-[14.5px] font-bold text-warning"
        >
          <TriangleAlert className="mt-0.5 size-[18px] shrink-0" aria-hidden />
          {providerName} n’est pas disponible le {formatEventDay(event.date).toLowerCase()}.
        </p>
      ) : availability === 'free' ? (
        <p className="flex items-center gap-2.5 rounded-xl bg-success-muted px-3.5 py-2.5 text-[14.5px] font-bold text-success">
          <CircleCheck className="size-[18px] shrink-0" aria-hidden />
          {providerName} est disponible le {formatEventDay(event.date).toLowerCase()}
        </p>
      ) : null}

      {budget && adjustment.budgetMin === undefined && adjustment.budgetMax === undefined && (
        <p className="flex items-center gap-2 text-[13.5px] text-muted-foreground">
          <Lock className="size-[15px] shrink-0" aria-hidden />
          Le prestataire voit la fourchette de budget
          {event.budgetAmount !== null
            ? `, pas ton budget exact (${formatPrice(event.budgetAmount)}).`
            : '.'}
        </p>
      )}
      {adjusted.length > 0 && (
        <p
          data-testid="request-adjustment"
          className="rounded-xl bg-muted px-3.5 py-2.5 text-[14px] font-bold"
        >
          Pour cette demande : {adjusted.join(' · ')}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-dashed pt-3 text-[13.5px] text-muted-foreground">
        <span>
          {adjusted.length > 0
            ? 'Le reste vient de ton événement.'
            : 'Ces informations viennent de ton événement : rien à ressaisir.'}
        </span>
        {onAdjust && (
          <button
            type="button"
            onClick={onAdjust}
            className="inline-flex min-h-9 items-center gap-1.5 text-[14.5px] font-extrabold text-primary hover:underline"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Ajuster pour ce prestataire
          </button>
        )}
      </div>
    </div>
  );
}

function Fact({
  icon: Icon,
  className,
  children,
}: {
  icon: typeof MapPin;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li className={cn('flex min-w-0 items-center gap-2', className)}>
      <Icon className="size-4 shrink-0 opacity-90" aria-hidden />
      <span className="truncate">{children}</span>
    </li>
  );
}

/**
 * Sans événement dans l'adresse : choisir l'un de ses événements à venir, ou « Sans événement ».
 * Pastilles : prestataire déjà dans l'événement, ou pas libre ce jour-là.
 */
export function EventPicker({
  events,
  value,
  onChange,
  providerId,
  takenDates,
}: {
  events: EventSummary[];
  value: string;
  onChange: (value: string) => void;
  providerId: string;
  takenDates: ReadonlySet<string>;
}) {
  return (
    <div role="radiogroup" aria-label="Pour quel événement ?" className="flex flex-col gap-2.5">
      {events.map(({ event, providerIds }) => (
        <Choice
          key={event.id}
          checked={value === event.id}
          onSelect={() => onChange(event.id)}
          media={
            <img
              src={EVENT_TYPE_PHOTOS[event.type]}
              alt=""
              className="size-12 shrink-0 rounded-xl bg-muted object-cover"
            />
          }
          title={event.name}
          subtitle={`${formatEventDay(event.date)} · ${event.city} · ${plural(event.guestCount, 'invité')}`}
          badge={
            takenDates.has(event.date) ? (
              <Badge tone="warning">Pas libre ce jour-là</Badge>
            ) : providerIds.includes(providerId) ? (
              <Badge tone="neutral">Déjà dans l’événement</Badge>
            ) : null
          }
        />
      ))}
      <Choice
        checked={value === NO_EVENT}
        onSelect={() => onChange(NO_EVENT)}
        media={
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
            <CircleSlash className="size-5" aria-hidden />
          </span>
        }
        title="Sans événement"
        subtitle="Je remplis les informations moi-même"
      />
    </div>
  );
}

function Choice({
  checked,
  onSelect,
  media,
  title,
  subtitle,
  badge,
}: {
  checked: boolean;
  onSelect: () => void;
  media: ReactNode;
  title: string;
  subtitle: string;
  badge?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl border-[1.5px] bg-card px-3 py-2.5 text-left transition-colors sm:gap-3.5 sm:px-3.5',
        checked ? 'border-primary bg-primary/[0.03] ring-1 ring-primary' : 'hover:border-ochre',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-[22px] shrink-0 rounded-full border-2',
          checked ? 'border-[7px] border-primary' : 'border-input',
        )}
      />
      {media}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15.5px] font-extrabold">{title}</span>
        <span className="truncate text-[13.5px] text-muted-foreground">{subtitle}</span>
        {badge && <span className="mt-1 sm:hidden">{badge}</span>}
      </span>
      {badge && <span className="hidden sm:block">{badge}</span>}
    </button>
  );
}

function Badge({ tone, children }: { tone: 'warning' | 'neutral'; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap',
        tone === 'warning' ? 'bg-warning-muted text-warning' : 'bg-muted text-muted-foreground',
      )}
    >
      {children}
    </span>
  );
}
