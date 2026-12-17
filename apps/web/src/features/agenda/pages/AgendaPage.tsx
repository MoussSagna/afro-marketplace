import {
  ApiError,
  EVENT_TYPE_LABELS,
  providerAgendaByDay,
  toIsoDate,
  useBlockDate,
  useBookings,
  useMyProviderProfile,
  useMyUnavailabilities,
  useQuoteRequests,
  useUnblockDate,
  useUpdateMyProviderProfile,
  type ProviderAgendaEntry,
} from '@afro/common';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  cursorFromIsoDate,
  dayLabel,
  monthGrid,
  monthLabel,
  moveMonth,
  WEEK_DAYS,
  weeks,
} from '@/lib/calendar';
import { cn } from '@/lib/utils';
import { AgendaPhone } from '../components/AgendaPhone';

/** Le réglage « réservations maximum par jour » (règle n° 3). */
function MaxPerDaySetting() {
  const profile = useMyProviderProfile();
  const update = useUpdateMyProviderProfile();
  const [draft, setDraft] = useState<string | null>(null);
  const inputId = useId();
  const current = profile.data?.profile.maxBookingsPerDay;
  const value = draft ?? (current === undefined ? '' : String(current));
  const parsed = Number(value);
  const isValid = Number.isInteger(parsed) && parsed >= 1 && parsed <= 20;

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (isValid)
          update.mutate({ maxBookingsPerDay: parsed }, { onSuccess: () => setDraft(null) });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={inputId}>Réservations maximum par jour</Label>
        <Input
          id={inputId}
          inputMode="numeric"
          className="w-24"
          value={value}
          onChange={(event) => setDraft(event.target.value)}
          aria-invalid={!isValid}
        />
      </div>
      <Button
        type="submit"
        variant="outline"
        disabled={!isValid || draft === null || update.isPending}
      >
        Enregistrer
      </Button>
      <p className="basis-full text-sm text-muted-foreground" role="status">
        {update.isSuccess && draft === null
          ? 'Réglage enregistré.'
          : 'Au-delà, le jour apparaît complet et les clients ne peuvent plus demander de devis pour cette date.'}
      </p>
    </form>
  );
}

/** « 2 réservations max. par jour » : le réglage s'ouvre dans une fenêtre (écran 4 de la maquette). */
function MaxPerDayButton() {
  const max = useMyProviderProfile().data?.profile.maxBookingsPerDay;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 self-start rounded-full px-4 font-bold">
          <SlidersHorizontal aria-hidden />
          {max === undefined
            ? 'Réservations par jour'
            : `${max} réservation${max > 1 ? 's' : ''} max. par jour`}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Réservations par jour</DialogTitle>
          <DialogDescription>Combien d’événements peux-tu assurer le même jour ?</DialogDescription>
        </DialogHeader>
        <MaxPerDaySetting />
      </DialogContent>
    </Dialog>
  );
}

/** Le texte court d'une case : « Mariage · Mariam », « Devis · Ibrahim », « Demande · Awa ». */
function entryText(entry: ProviderAgendaEntry) {
  if (entry.kind === 'booking')
    return `${EVENT_TYPE_LABELS[entry.eventType]} · ${entry.clientFirstName}`;
  return `${entry.requestStatus === 'quoted' ? 'Devis' : 'Demande'} · ${entry.clientFirstName}`;
}

/** Les hachures d'un jour bloqué (maquette : rayures beiges). */
const HATCH = {
  backgroundImage:
    'repeating-linear-gradient(135deg, color-mix(in oklab, var(--border) 90%, transparent) 0 4px, transparent 4px 9px)',
};

/**
 * Sprint 6 de la refonte (16/12/2026, écran 4 de la maquette `maquette-espace-pro/`) : l'agenda du prestataire.
 * Sur le même mois : les réservations (pastille brune « Mariage · Mariam »), les demandes et devis en attente
 * (pastille jaune, pour ne pas promettre deux fois la même date) et les jours bloqués (hachures).
 * Un clic sur un jour libre le bloque ; sur un jour bloqué, le débloque. Une réservation ou une demande ouvre la
 * demande. Le réglage « réservations max. par jour » est dans le bouton du haut.
 * Téléphone : `AgendaPhone` (sprint T5, 17/12/2026).
 */
export function AgendaPage({ today = toIsoDate(new Date()) }: { today?: string }) {
  usePageMeta('Agenda');
  const isPhone = useIsPhone();
  const [cursor, setCursor] = useState(() => cursorFromIsoDate(today));
  const days = useMemo(() => monthGrid(cursor), [cursor]);
  const range = { from: days.find(Boolean)!, to: days.at(-1)! };
  const unavailabilities = useMyUnavailabilities(range);
  const bookings = useBookings('provider');
  const requests = useQuoteRequests('provider');
  const block = useBlockDate();
  const unblock = useUnblockDate();
  const error = block.error ?? unblock.error;

  const manualByDay = new Map(
    (unavailabilities.data ?? []).filter((u) => u.reason === 'manual').map((u) => [u.date, u]),
  );
  const agenda = useMemo(
    () => providerAgendaByDay(bookings.data ?? [], requests.data ?? []),
    [bookings.data, requests.data],
  );
  const label = monthLabel(cursor);
  const isPending = block.isPending || unblock.isPending;
  const isCurrentMonth =
    cursor.year === cursorFromIsoDate(today).year &&
    cursor.month === cursorFromIsoDate(today).month;
  // Les cases avant le 1er et après le dernier jour : les jours des mois voisins, grisés.
  const grid = days.map((day, index) => {
    if (day) return { day, outside: false };
    const first = new Date(`${days.find(Boolean)!}T00:00:00Z`);
    first.setUTCDate(first.getUTCDate() - (days.findIndex(Boolean) - index));
    return { day: toIsoDate(first), outside: true };
  });
  const last = new Date(`${days.at(-1)!}T00:00:00Z`);
  while (grid.length % 7 !== 0) {
    last.setUTCDate(last.getUTCDate() + 1);
    grid.push({ day: toIsoDate(last), outside: true });
  }

  // Téléphone (sprint T5) : calendrier compact, toucher un jour le sélectionne (`AgendaPhone`).
  if (isPhone)
    return (
      <section aria-labelledby="agenda-title" className="flex flex-col gap-3">
        <h1 id="agenda-title" className="sr-only">
          Agenda
        </h1>
        <AgendaPhone
          label={label}
          today={today}
          isCurrentMonth={isCurrentMonth}
          grid={grid}
          agenda={agenda}
          manualByDay={manualByDay}
          bookings={bookings.data ?? []}
          requests={requests.data ?? []}
          onPrevious={() => setCursor((c) => moveMonth(c, -1))}
          onNext={() => setCursor((c) => moveMonth(c, 1))}
          onToday={() => setCursor(cursorFromIsoDate(today))}
          onBlock={(day) => block.mutate(day)}
          onUnblock={(id) => unblock.mutate(id)}
          isPending={isPending}
          error={
            error
              ? error instanceof ApiError
                ? error.message
                : 'La modification a échoué.'
              : undefined
          }
        />
      </section>
    );

  const cell =
    'flex h-16 w-full flex-col items-start justify-between gap-1 overflow-hidden rounded-[12px] border p-1.5 text-left text-xs sm:h-[88px] sm:p-2';

  return (
    <section aria-labelledby="agenda-title" className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1
            id="agenda-title"
            className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]"
          >
            Agenda
          </h1>
          <p className="text-muted-foreground">
            Clique sur un jour libre pour le bloquer. Un client ne peut pas te demander un jour
            bloqué.
          </p>
        </div>
        <MaxPerDayButton />
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full"
          aria-label="Mois précédent"
          onClick={() => setCursor((c) => moveMonth(c, -1))}
        >
          <ChevronLeft />
        </Button>
        <p
          className="min-w-44 text-center font-display text-[22px] font-black capitalize"
          aria-live="polite"
        >
          {label}
        </p>
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full"
          aria-label="Mois suivant"
          onClick={() => setCursor((c) => moveMonth(c, 1))}
        >
          <ChevronRight />
        </Button>
        <Button
          variant="secondary"
          className="rounded-full font-bold"
          disabled={isCurrentMonth}
          onClick={() => setCursor(cursorFromIsoDate(today))}
        >
          Aujourd’hui
        </Button>
        <ul
          aria-label="Légende"
          className="flex flex-wrap gap-4 text-sm font-semibold text-muted-foreground sm:ml-auto"
        >
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-[4px] bg-primary" aria-hidden /> Réservé
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className="size-3 rounded-[4px] border border-warning/50 bg-warning-muted"
              aria-hidden
            />{' '}
            Demande ou devis en attente
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-[4px] border" style={HATCH} aria-hidden /> Bloqué
          </li>
        </ul>
      </div>

      <div className="rounded-[20px] border bg-card p-2 shadow-card sm:p-4">
        <table
          className="w-full table-fixed border-separate border-spacing-1 text-sm"
          aria-label={label}
        >
          <thead>
            <tr>
              {WEEK_DAYS.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className="pb-1 text-xs font-bold text-muted-foreground capitalize sm:text-sm"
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
                      <td key={day} className="align-top" aria-hidden>
                        <div className={cn(cell, 'border-transparent text-muted-foreground/60')}>
                          <span className="font-bold">{number}</span>
                        </div>
                      </td>
                    );
                  const past = day < today;
                  const manual = manualByDay.get(day);
                  const entries = agenda.get(day);
                  const booked = entries?.bookings ?? [];
                  const pending = entries?.pending ?? [];
                  const isToday = day === today;
                  const dayNumber = (
                    <span className={cn('text-sm font-bold', past && 'text-muted-foreground')}>
                      {number}
                    </span>
                  );

                  if (booked.length > 0 || pending.length > 0) {
                    const first = booked[0] ?? pending[0]!;
                    const what =
                      booked.length > 0
                        ? `réservé (${booked.length})`
                        : `${pending.length} demande${pending.length > 1 ? 's' : ''} en attente`;
                    return (
                      <td key={day} className="align-top">
                        <Link
                          to={`/pro/demandes/${first.quoteRequestId}`}
                          aria-label={`${dayLabel(day)} : ${what}, ${entryText(first)}, voir la demande`}
                          className={cn(
                            cell,
                            'transition-[filter] outline-none hover:brightness-[0.97] focus-visible:ring-[3px] focus-visible:ring-ring',
                            booked.length > 0
                              ? 'border-ochre/30 bg-ochre/12'
                              : 'border-border bg-card',
                            isToday && 'border-2 border-foreground',
                            past && 'opacity-70',
                          )}
                        >
                          {dayNumber}
                          <span className="flex w-full flex-col gap-0.5">
                            {[...booked, ...pending].slice(0, 2).map((entry) => (
                              <span
                                key={`${entry.kind}-${entry.quoteRequestId}`}
                                className={cn(
                                  'hidden truncate rounded-md px-1.5 py-0.5 text-[11px] font-bold sm:block',
                                  entry.kind === 'booking'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-warning-muted text-warning',
                                )}
                              >
                                {entryText(entry)}
                              </span>
                            ))}
                            <span
                              className={cn(
                                'size-2 rounded-full sm:hidden',
                                booked.length > 0 ? 'bg-primary' : 'bg-warning',
                              )}
                              aria-hidden
                            />
                          </span>
                        </Link>
                      </td>
                    );
                  }
                  return (
                    <td key={day} className="align-top">
                      <button
                        type="button"
                        disabled={past || isPending}
                        aria-pressed={!!manual}
                        aria-label={`${dayLabel(day)} : ${manual ? 'bloqué, cliquer pour débloquer' : 'libre, cliquer pour bloquer'}`}
                        onClick={() => (manual ? unblock.mutate(manual.id) : block.mutate(day))}
                        style={manual && !past ? HATCH : undefined}
                        className={cn(
                          cell,
                          'transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-default',
                          past && 'border-transparent bg-muted/40',
                          !past && manual && 'bg-secondary/40 text-muted-foreground',
                          !past && !manual && 'bg-card hover:bg-muted',
                          isToday && 'border-2 border-foreground',
                        )}
                      >
                        {dayNumber}
                        {manual && !past && (
                          <span className="hidden text-[11px] font-bold sm:block">Bloqué</span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error instanceof ApiError ? error.message : 'La modification a échoué.'}
          </p>
        )}
      </div>
    </section>
  );
}
