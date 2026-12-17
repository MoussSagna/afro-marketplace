import {
  BOOKING_STATUS_SHORT_LABELS,
  EVENT_TYPE_LABELS,
  formatPrice,
  requestBudgetLabel,
  useMyProviderProfile,
  useUpdateMyProviderProfile,
  type BookingSummary,
  type ProviderAgendaDay,
  type ProviderAgendaEntry,
  type QuoteRequestSummary,
  type Unavailability,
} from '@afro/common';
import {
  CalendarCheck,
  CalendarX2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { WEEK_DAYS, dayLabel, weeks } from '@/lib/calendar';
import { cn } from '@/lib/utils';
import { eventPhoto } from '@/features/quote-requests/lib/eventPhotos';

/** Les hachures d'un jour bloqué (comme sur ordinateur). */
const HATCH = {
  backgroundImage:
    'repeating-linear-gradient(135deg, color-mix(in oklab, var(--border) 90%, transparent) 0 3px, transparent 3px 7px)',
};

/** « Dimanche 27 décembre » */
const dayTitle = (day: string) => {
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

export interface AgendaPhoneProps {
  label: string;
  today: string;
  isCurrentMonth: boolean;
  grid: { day: string; outside: boolean }[];
  agenda: Map<string, ProviderAgendaDay>;
  manualByDay: Map<string, Unavailability>;
  bookings: readonly BookingSummary[];
  requests: readonly QuoteRequestSummary[];
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onBlock: (day: string) => void;
  onUnblock: (id: string) => void;
  isPending: boolean;
  error?: string;
}

/**
 * L'agenda sur téléphone (sprint T5, maquette `maquette-espace-pro/telephone-agenda/`) : le mois en haut (‹ ›,
 * « Aujourd'hui », « N max. par jour »), un calendrier compact (un point brun = réservé, jaune = demande ou devis en
 * attente, hachures = bloqué). Toucher un jour le SÉLECTIONNE (il ne se bloque pas tout de suite) : son détail
 * s'affiche dessous (réservations et demandes, ou « Bloquer ce jour » / « Débloquer »).
 */
export function AgendaPhone(props: AgendaPhoneProps) {
  const { grid, agenda, manualByDay, today } = props;
  const [selected, setSelected] = useState<string | null>(() =>
    grid.some((c) => !c.outside && c.day === today) ? today : null,
  );
  const [maxOpen, setMaxOpen] = useState(false);
  const max = useMyProviderProfile().data?.profile.maxBookingsPerDay;
  // Le jour choisi n'est plus dans le mois affiché (changement de mois) : plus de détail.
  const current = selected && grid.some((c) => !c.outside && c.day === selected) ? selected : null;

  const monthDays = grid.filter((c) => !c.outside).map((c) => c.day);
  const upcoming = monthDays
    .filter((d) => d >= today)
    .reduce((n, d) => n + (agenda.get(d)?.bookings.length ?? 0), 0);
  const waiting = monthDays.reduce((n, d) => n + (agenda.get(d)?.pending.length ?? 0), 0);
  const blocked = monthDays.filter((d) => manualByDay.has(d)).length;

  return (
    <div className="flex flex-col gap-3" data-testid="agenda-phone">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Mois précédent"
          onClick={props.onPrevious}
          className={ROUND}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p
          className="flex-1 text-center font-sans text-[19px] font-black capitalize"
          aria-live="polite"
        >
          {props.label}
        </p>
        <button type="button" aria-label="Mois suivant" onClick={props.onNext} className={ROUND}>
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={props.isCurrentMonth}
          onClick={props.onToday}
          className={cn(CHIP, 'disabled:opacity-50')}
        >
          Aujourd’hui
        </button>
        <button type="button" onClick={() => setMaxOpen(true)} className={CHIP}>
          <SlidersHorizontal className="size-4" aria-hidden />
          {max === undefined ? 'Réservations par jour' : `${max} max. par jour`}
        </button>
      </div>

      <ul
        aria-label="Légende"
        className="flex gap-3 px-0.5 text-[11.5px] font-bold text-muted-foreground"
      >
        <li className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-primary" aria-hidden /> Réservé
        </li>
        <li className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-warning" aria-hidden /> En attente
        </li>
        <li className="flex items-center gap-1">
          <span className="size-2.5 rounded-full border" style={HATCH} aria-hidden /> Bloqué
        </li>
      </ul>

      <div className="rounded-[20px] border border-[#f1e5d8] bg-card p-2 shadow-card">
        <table
          className="w-full table-fixed border-separate border-spacing-0.5"
          aria-label={props.label}
        >
          <thead>
            <tr>
              {WEEK_DAYS.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className="pb-1.5 text-[11px] font-extrabold text-muted-foreground capitalize"
                >
                  {day.replace('.', '')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks(grid).map((week, w) => (
              <tr key={w}>
                {week.map(({ day, outside }) => {
                  const number = Number(day.slice(8));
                  if (outside)
                    return (
                      <td key={day} aria-hidden>
                        <span className="flex h-11 items-center justify-center text-sm font-semibold text-muted-foreground/50">
                          {number}
                        </span>
                      </td>
                    );
                  const entries = agenda.get(day);
                  const booked = entries?.bookings.length ?? 0;
                  const pending = entries?.pending.length ?? 0;
                  const manual = manualByDay.has(day);
                  const past = day < today;
                  const isSelected = day === current;
                  const state = booked
                    ? `réservé (${booked})`
                    : pending
                      ? `${plural(pending, 'demande')} en attente`
                      : manual
                        ? 'bloqué'
                        : past
                          ? 'passé'
                          : 'libre';
                  return (
                    <td key={day}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        aria-label={`${dayLabel(day)} : ${state}`}
                        onClick={() => setSelected(day)}
                        style={manual && !isSelected ? HATCH : undefined}
                        className={cn(
                          'flex h-11 w-full flex-col items-center justify-center gap-[3px] rounded-[12px] text-sm font-extrabold outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                          past && !isSelected && 'text-muted-foreground/60',
                          manual && !isSelected && 'text-muted-foreground line-through',
                          day === today &&
                            !isSelected &&
                            'shadow-[inset_0_0_0_2px_var(--color-foreground)]',
                          isSelected && 'bg-sidebar text-sidebar-foreground',
                        )}
                      >
                        {number}
                        <span
                          aria-hidden
                          className={cn(
                            'size-1.5 rounded-full',
                            booked
                              ? isSelected
                                ? 'bg-sidebar-foreground'
                                : 'bg-primary'
                              : pending
                                ? 'bg-warning'
                                : 'bg-transparent',
                          )}
                        />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {props.error && (
        <p role="alert" className="text-sm text-destructive">
          {props.error}
        </p>
      )}

      {current && (
        <DayDetail
          day={current}
          {...props}
          max={max}
          entries={agenda.get(current)}
          manual={manualByDay.get(current)}
        />
      )}

      <p className="text-center text-[12.5px] font-bold text-muted-foreground">
        Ce mois-ci : {plural(upcoming, 'réservation')} à venir · {plural(waiting, 'demande')} en
        attente · {plural(blocked, 'jour')} bloqué{blocked > 1 ? 's' : ''}
      </p>

      <MaxPerDaySheet open={maxOpen} onOpenChange={setMaxOpen} />
    </div>
  );
}

const ROUND =
  'flex size-10 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring';
const CHIP =
  'inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] font-extrabold shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

/** Le détail du jour choisi, sous le calendrier. */
function DayDetail({
  day,
  today,
  entries,
  manual,
  max,
  bookings,
  requests,
  onBlock,
  onUnblock,
  isPending,
}: AgendaPhoneProps & {
  day: string;
  entries?: ProviderAgendaDay;
  manual?: Unavailability;
  max?: number;
}) {
  const all = [...(entries?.bookings ?? []), ...(entries?.pending ?? [])];
  const past = day < today;
  const booked = entries?.bookings.length ?? 0;
  const status =
    booked > 0
      ? `${booked} / ${max ?? booked} réservation${(max ?? booked) > 1 ? 's' : ''}`
      : all.length > 0
        ? 'En attente'
        : manual
          ? 'Bloqué'
          : past
            ? 'Passé'
            : 'Libre';

  return (
    <section aria-label={`Le ${dayLabel(day)}`} className="mt-1 flex flex-col gap-2">
      <h2 className="flex items-center justify-between px-0.5 font-sans text-[15px] font-black">
        {dayTitle(day)}
        <small className="text-xs font-bold text-muted-foreground">{status}</small>
      </h2>
      {all.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {all.map((entry) => (
            <li key={`${entry.kind}-${entry.quoteRequestId}`}>
              <EntryCard entry={entry} bookings={bookings} requests={requests} />
            </li>
          ))}
        </ul>
      ) : past ? (
        <p className="rounded-[20px] border border-[#f1e5d8] bg-card p-4 text-[13.5px] text-muted-foreground shadow-card">
          Ce jour est passé.
        </p>
      ) : (
        <div className="rounded-[20px] border border-[#f1e5d8] bg-card p-4 shadow-card">
          <p className="text-[13.5px] text-muted-foreground">
            {manual
              ? 'Ce jour est bloqué : les clients ne peuvent pas le demander.'
              : 'Les clients peuvent te demander ce jour. Bloque-le si tu n’es pas disponible.'}
          </p>
          <Button
            className="mt-3 h-11 w-full rounded-[14px] bg-sidebar text-[15px] font-black text-sidebar-foreground hover:bg-sidebar/90"
            disabled={isPending}
            onClick={() => (manual ? onUnblock(manual.id) : onBlock(day))}
          >
            {manual ? <CalendarCheck aria-hidden /> : <CalendarX2 aria-hidden />}
            {manual ? 'Débloquer ce jour' : 'Bloquer ce jour'}
          </Button>
        </div>
      )}
    </section>
  );
}

/** Une réservation ou une demande du jour : vignette, « Type · Client », ville · invités, état, montant. */
function EntryCard({
  entry,
  bookings,
  requests,
}: {
  entry: ProviderAgendaEntry;
  bookings: readonly BookingSummary[];
  requests: readonly QuoteRequestSummary[];
}) {
  const request = requests.find((r) => r.request.id === entry.quoteRequestId);
  const booking = bookings.find(
    (b) => b.booking.quoteRequestId === entry.quoteRequestId && b.booking.status !== 'cancelled',
  );
  const client = request?.client ?? booking?.client;
  const name = client ? `${client.firstName} ${client.lastNameInitial}` : entry.clientFirstName;
  const meta = [
    request?.request.eventCity,
    request?.request.guestCount ? `${request.request.guestCount} invités` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const isBooking = entry.kind === 'booking';
  const amount =
    isBooking && booking
      ? formatPrice(booking.booking.totalAmount)
      : request
        ? requestBudgetLabel(request.request)
        : null;

  return (
    <article className="relative rounded-[20px] border border-[#f1e5d8] bg-card p-3.5 shadow-card">
      <div className="flex items-center gap-3">
        <span className="size-14 shrink-0 overflow-hidden rounded-[14px] bg-secondary">
          <img
            src={eventPhoto(entry.eventType, '/images/hero/celebration-900.webp')}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-sans text-[15.5px] leading-snug font-black">
            <Link
              to={`/pro/demandes/${entry.quoteRequestId}`}
              className="rounded outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {EVENT_TYPE_LABELS[entry.eventType]} · {name}
            </Link>
          </h3>
          {meta && <p className="mt-0.5 text-[12.5px] text-muted-foreground">{meta}</p>}
        </div>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-3">
        {isBooking ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-success-muted px-2.5 py-1 text-xs font-extrabold text-success">
            <Check className="size-3.5" aria-hidden />
            {booking ? BOOKING_STATUS_SHORT_LABELS[booking.booking.status] : 'Réservé'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-warning-muted px-2.5 py-1 text-xs font-extrabold text-warning">
            <Clock className="size-3.5" aria-hidden />
            {entry.requestStatus === 'quoted' ? 'Devis envoyé' : 'Demande à traiter'}
          </span>
        )}
        {amount && (
          <span className="text-right text-[14px] font-black whitespace-nowrap">
            {amount === 'Non précisé' ? 'Budget non précisé' : amount}
          </span>
        )}
      </div>
    </article>
  );
}

/** « N max. par jour » sur téléphone : un panneau du bas avec − / + (1 à 20) et « Enregistrer ». */
function MaxPerDaySheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const current = useMyProviderProfile().data?.profile.maxBookingsPerDay ?? 1;
  const update = useUpdateMyProviderProfile();
  const [draft, setDraft] = useState<number | null>(null);
  const value = draft ?? current;

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) setDraft(null);
        onOpenChange(next);
      }}
    >
      <DrawerContent className="h-auto">
        <div className="px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerTitle className="font-sans text-[19px] font-black">
            Réservations par jour
          </DrawerTitle>
          <DrawerDescription className="mt-1 text-sm text-muted-foreground">
            Combien d’événements peux-tu assurer le même jour ? Au-delà, le jour est complet pour
            les clients.
          </DrawerDescription>
          <div className="my-6 flex items-center justify-center gap-7">
            <button
              type="button"
              aria-label="Une de moins"
              disabled={value <= 1}
              onClick={() => setDraft(value - 1)}
              className={cn(ROUND, 'size-12 disabled:opacity-40')}
            >
              <Minus className="size-5" aria-hidden />
            </button>
            <output aria-live="polite" className="min-w-10 text-center text-[34px] font-black">
              {value}
            </output>
            <button
              type="button"
              aria-label="Une de plus"
              disabled={value >= 20}
              onClick={() => setDraft(value + 1)}
              className={cn(ROUND, 'size-12 disabled:opacity-40')}
            >
              <Plus className="size-5" aria-hidden />
            </button>
          </div>
          <Button
            className="h-12 w-full rounded-[14px] bg-sidebar text-[15.5px] font-black text-sidebar-foreground hover:bg-sidebar/90"
            disabled={update.isPending || value === current}
            onClick={() =>
              update.mutate(
                { maxBookingsPerDay: value },
                {
                  onSuccess: () => {
                    setDraft(null);
                    onOpenChange(false);
                  },
                },
              )
            }
          >
            Enregistrer
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
