import {
  acceptedThisMonth,
  addDays,
  EVENT_TYPE_LABELS,
  expiringSoonCount,
  formatPrice,
  providerPerformance,
  reviewsAwaitingReply,
  toIsoDate,
  useBookings,
  useMyReviews,
  useMyUnavailabilities,
  useQuoteRequests,
  type BookingSummary,
  type QuoteRequestSummary,
} from '@afro/common';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  MessageSquare,
  Star,
  TrendingUp,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { eventPhoto } from '@/features/quote-requests/lib/eventPhotos';
import { RequestStatusBadge } from '@/features/quote-requests/components/RequestStatusBadge';

const CARD = 'rounded-[20px] border border-[#f1e5d8] bg-card shadow-card';

/** « 27 févr. 2027 » : encore plus court, pour les lignes sur téléphone. */
function phoneDate(isoDate: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** « sam. 27 févr. 2027 » : court, pour les lignes du tableau de bord. */
function shortDate(isoDate: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

// ------------------------------------------------------------------ Les 4 chiffres

type Tone = 'rose' | 'sun' | 'sand' | 'green';
const TONES: Record<Tone, string> = {
  rose: 'bg-[#fde3dc] text-primary',
  sun: 'bg-[#fdefc8] text-[#a8660b]',
  sand: 'bg-muted text-primary',
  green: 'bg-success-muted text-success',
};

function StatTile({
  icon: Icon,
  tone,
  value,
  label,
  hint,
  to,
}: {
  icon: LucideIcon;
  tone: Tone;
  value: string;
  label: string;
  /** La petite ligne sous le libellé : une alerte (ocre) ou une bonne nouvelle (vert). */
  hint?: { text: string; icon: LucideIcon; good?: boolean };
  to: string;
}) {
  const HintIcon = hint?.icon;
  return (
    <Link
      to={to}
      className={cn(
        CARD,
        // Téléphone (sprint T1) : une grille, l'icône et le chiffre sur la 1re ligne, le libellé et l'info dessous
        // (`contents` fait « remonter » les 3 lignes de la colonne dans la grille).
        'flex items-center gap-3.5 p-4 outline-none transition-[translate,border-color] duration-200 hover:-translate-y-px hover:border-primary/20 focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none max-md:grid max-md:grid-cols-[auto_minmax(0,1fr)] max-md:content-start max-md:items-center max-md:gap-x-2.5 max-md:gap-y-0 max-md:rounded-[18px] max-md:p-3.5 lg:p-5',
      )}
    >
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-full max-md:size-9',
          TONES[tone],
        )}
      >
        <Icon className="size-[22px] max-md:size-[18px]" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col max-md:contents">
        <span className="text-[28px] leading-none font-black tabular-nums max-md:text-2xl">
          {value}
        </span>
        <span className="mt-1 text-[15px] leading-snug text-muted-foreground max-md:col-span-2 max-md:mt-2 max-md:text-[13px]">
          {label}
        </span>
        {hint && HintIcon && (
          <span
            className={cn(
              'mt-1 flex items-center gap-1 text-[13px] font-extrabold whitespace-nowrap max-md:col-span-2 max-md:items-start max-md:text-xs max-md:whitespace-normal',
              hint.good ? 'text-success' : 'text-warning',
            )}
          >
            <HintIcon className="size-3.5 shrink-0 max-md:mt-px" aria-hidden />
            {hint.text}
          </span>
        )}
      </span>
    </Link>
  );
}

/**
 * Les 4 chiffres du haut (maquette, écran 1) : demandes à traiter (et celles qui expirent sous 48 h), réservations
 * à venir, note (et avis sans réponse), devis acceptés ce mois. Les listes complètes viennent des requêtes déjà en
 * cache (demandes, réservations, avis) ; les calculs sont dans `rules/providerDashboard.ts`.
 */
export function DashboardStats({
  pending,
  upcoming,
  ratingAverage,
  ratingCount,
  now,
}: {
  pending: number;
  upcoming: number;
  ratingAverage: number;
  ratingCount: number;
  now: Date;
}) {
  const requests = useQuoteRequests('provider').data ?? [];
  const bookings = useBookings('provider').data ?? [];
  const reviews = useMyReviews().data ?? [];
  // Sur téléphone, « Réservations » n'a pas de lien dans le menu (sprint T4) : la case y mène.
  const isPhone = useIsPhone();
  const expiring = expiringSoonCount(
    requests.map((s) => s.request),
    now,
  );
  const toAnswer = reviewsAwaitingReply(reviews);
  const month = acceptedThisMonth(
    bookings.map((s) => s.booking),
    now,
  );
  const nextBooking = bookings
    .map((s) => s.booking)
    .filter((b) => b.status === 'confirmed' && b.eventDate >= toIsoDate(now))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0];
  const daysToNext = nextBooking
    ? Math.round(
        (new Date(`${nextBooking.eventDate}T00:00:00Z`).getTime() -
          new Date(`${toIsoDate(now)}T00:00:00Z`).getTime()) /
          86_400_000,
      )
    : null;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
      <StatTile
        icon={FileText}
        tone="rose"
        value={String(pending)}
        label="demandes à traiter"
        to="/pro/demandes"
        hint={
          expiring > 0
            ? { icon: Clock, text: `${expiring} expire${expiring > 1 ? 'nt' : ''} sous 48 h` }
            : undefined
        }
      />
      <StatTile
        icon={CalendarCheck}
        tone="sun"
        value={String(upcoming)}
        label="réservations à venir"
        to={isPhone ? '/pro/reservations' : '/pro/agenda'}
        hint={
          daysToNext !== null
            ? {
                icon: CalendarDays,
                good: true,
                text:
                  daysToNext === 0 ? 'Prochaine : aujourd’hui' : `Prochaine dans ${daysToNext} j`,
              }
            : undefined
        }
      />
      <StatTile
        icon={Star}
        tone="sand"
        value={ratingAverage.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}
        label={`note moyenne (${ratingCount} avis)`}
        to="/pro/avis"
        hint={
          toAnswer > 0 ? { icon: MessageSquare, text: `${toAnswer} avis sans réponse` } : undefined
        }
      />
      <StatTile
        icon={TrendingUp}
        tone="green"
        value={formatPrice(month.total)}
        label="devis acceptés ce mois"
        to="/pro/agenda"
        hint={
          month.count > 0
            ? {
                icon: CalendarCheck,
                good: true,
                text: `${month.count} réservation${month.count > 1 ? 's' : ''}`,
              }
            : undefined
        }
      />
    </div>
  );
}

// ------------------------------------------------------------------ Panneaux

export function Panel({
  id,
  title,
  link,
  badge,
  children,
  className,
}: {
  id: string;
  title: string;
  link?: { to: string; label: string };
  /** Téléphone seulement : une étiquette à droite du titre (ex. « 30 derniers jours »). */
  badge?: string;
  children: ReactNode;
  className?: string;
}) {
  // Sur téléphone (sprint T1), le titre passe au-dessus de la carte, comme dans la maquette.
  return (
    <section
      role="region"
      aria-labelledby={id}
      className={cn(
        'md:rounded-[20px] md:border md:border-[#f1e5d8] md:bg-card md:p-5 md:shadow-card lg:px-6',
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3 max-md:mb-2.5 max-md:px-0.5">
        <h2 id={id} className="font-sans text-xl font-black max-md:text-[19px]">
          {title}
        </h2>
        {badge && (
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-extrabold text-muted-foreground md:hidden">
            {badge}
          </span>
        )}
        {link && (
          <Link
            to={link.to}
            className="inline-flex items-center gap-1 rounded-md text-sm font-extrabold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {link.label}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      <div className="max-md:rounded-[20px] max-md:border max-md:border-[#f1e5d8] max-md:bg-card max-md:p-3.5 max-md:shadow-card">
        {children}
      </div>
    </section>
  );
}

/** Une demande récente : photo d'ambiance, type et invités, client, date, ville, statut. */
export function RecentRequestRow({ summary }: { summary: QuoteRequestSummary }) {
  const { request, client } = summary;
  const photo = eventPhoto(request.eventType);
  const name = `${client.firstName} ${client.lastNameInitial}`;
  return (
    <article className="group relative flex items-center gap-4 border-t border-[#f3e8dc] py-3 first:border-t-0 first:pt-0 max-md:gap-3 max-md:last:pb-0">
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary max-md:w-16">
        {photo ? (
          <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <span
            aria-hidden
            className="flex size-full items-center justify-center text-2xl font-black text-primary"
          >
            {client.firstName.charAt(0)}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-[17px] font-black max-md:truncate max-md:text-[15px]">
          <Link
            to={`/pro/demandes/${request.id}`}
            className="rounded outline-none after:absolute after:inset-0 focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {EVENT_TYPE_LABELS[request.eventType]}
            {/* Ordinateur : le nombre d'invités ; téléphone : le client (les invités passent dans la ligne du dessous). */}
            <span className="max-md:hidden">
              {request.guestCount ? ` · ${request.guestCount} invités` : ''}
            </span>
            <span className="md:hidden"> · {name}</span>
          </Link>
        </h3>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted-foreground md:hidden">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            {[
              phoneDate(request.eventDate),
              request.eventCity,
              request.guestCount ? `${request.guestCount} inv.` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </p>
        <RequestStatusBadge request={request} side="provider" className="mt-1.5 md:hidden" />
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground max-md:hidden">
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="size-4" aria-hidden />
            {name}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden />
            {shortDate(request.eventDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden />
            {request.eventCity}
          </span>
        </p>
      </div>
      <RequestStatusBadge request={request} side="provider" className="shrink-0 max-md:hidden" />
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </article>
  );
}

/**
 * « Prochaines dates » : les 7 jours à partir d'aujourd'hui (point ocre = réservation, barré = jour bloqué),
 * puis la prochaine réservation. Sur téléphone (sprint T1), des flèches font passer aux 7 jours suivants ;
 * la réservation montrée est alors la première de ces 7 jours.
 */
export function NextDates({ bookings, now }: { bookings: BookingSummary[]; now: Date }) {
  const [week, setWeek] = useState(0);
  const today = toIsoDate(now);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, week * 7 + i));
  const blocked = useMyUnavailabilities({ from: days[0]!, to: days[6]! }).data ?? [];
  // Toutes les réservations (pas seulement les 5 du tableau de bord) : les semaines suivantes en ont besoin.
  const all = useBookings('provider').data ?? bookings;
  const active = all.filter((s) => s.booking.status !== 'cancelled');
  const booked = new Set([...bookings, ...active].map((s) => s.booking.eventDate));
  const blockedDays = new Set(blocked.map((u) => u.date));
  const next =
    week === 0
      ? bookings[0]
      : active
          .filter((s) => s.booking.eventDate >= days[0]! && s.booking.eventDate <= days[6]!)
          .sort((a, b) => a.booking.eventDate.localeCompare(b.booking.eventDate))[0];
  const dayMonth = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' });
  const month = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <>
      <p className="mb-1 text-center text-[15px] font-black first-letter:uppercase max-md:hidden">
        {month.format(new Date(`${today}T00:00:00Z`))}
      </p>
      <div className="mb-2 flex items-center justify-between md:hidden">
        <button
          type="button"
          onClick={() => setWeek((w) => w - 1)}
          disabled={week === 0}
          aria-label="7 jours précédents"
          className="flex size-9 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-30"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p className="text-[15px] font-black" aria-live="polite">
          Du {dayMonth.format(new Date(`${days[0]}T00:00:00Z`)).replace('.', '')} au{' '}
          {dayMonth.format(new Date(`${days[6]}T00:00:00Z`)).replace('.', '')}
        </p>
        <button
          type="button"
          onClick={() => setWeek((w) => w + 1)}
          disabled={week >= 7}
          aria-label="7 jours suivants"
          className="flex size-9 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-30"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
      <ol className="grid grid-cols-7 gap-1 text-center" aria-label="Les 7 prochains jours">
        {days.map((day) => {
          const date = new Date(`${day}T00:00:00Z`);
          const isBooked = booked.has(day);
          const isBlocked = blockedDays.has(day);
          const state = isBooked ? 'réservé' : isBlocked ? 'bloqué' : 'libre';
          return (
            <li key={day} className="flex flex-col items-center gap-1.5">
              <span className="text-[13px] font-bold text-muted-foreground first-letter:uppercase">
                {weekday.format(date).replace('.', '')}
              </span>
              <span
                aria-label={`${date.getUTCDate()} : ${state}`}
                className={cn(
                  'relative flex size-11 items-center max-md:size-10 justify-center rounded-full text-base font-extrabold',
                  day === today && 'bg-foreground text-background',
                  isBlocked && day !== today && 'text-clay line-through',
                )}
              >
                {date.getUTCDate()}
                {isBooked && (
                  <span aria-hidden className="absolute -bottom-1 size-1.5 rounded-full bg-ochre" />
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {next ? (
        <div className="mt-3 flex items-center gap-3 border-t border-[#f3e8dc] pt-3">
          <span className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-muted py-1.5">
            <span className="text-lg leading-tight font-black">
              {new Date(`${next.booking.eventDate}T00:00:00Z`).getUTCDate()}
            </span>
            <span className="text-[11px] font-extrabold text-muted-foreground uppercase">
              {new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' })
                .format(new Date(`${next.booking.eventDate}T00:00:00Z`))
                .replace('.', '')}
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-black">
              {next.client.firstName} {next.client.lastNameInitial}
            </span>
            <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {next.booking.eventAddress.split(',').pop()?.trim()}
              </span>
              <span>{formatPrice(next.booking.totalAmount)}</span>
            </span>
          </span>
          <span className="rounded-full bg-success-muted px-3 py-1 text-[13px] font-extrabold text-success">
            Confirmée
          </span>
        </div>
      ) : (
        <p className="mt-3 border-t border-[#f3e8dc] pt-3 text-sm text-muted-foreground">
          {week === 0 ? 'Aucune réservation à venir.' : 'Aucune réservation ces 7 jours-là.'}
        </p>
      )}
    </>
  );
}

/** « Tes performances » sur 30 jours : l'anneau du taux de réponse, puis reçues / devis / réservations. */
export function Performance({ now, responseTimeHours }: { now: Date; responseTimeHours?: number }) {
  const requests = useQuoteRequests('provider').data ?? [];
  const perf = providerPerformance(
    requests.map((s) => s.request),
    now,
  );
  const rate = perf.responseRate;
  const ring = `conic-gradient(var(--color-ochre) 0 ${rate ?? 0}%, var(--color-muted) ${rate ?? 0}% 100%)`;
  const rows: [string, number | string, string][] = [
    [
      'bg-success',
      perf.received,
      `demande${perf.received > 1 ? 's' : ''} reçue${perf.received > 1 ? 's' : ''}`,
    ],
    ['bg-ochre', perf.quoted, `devis envoyé${perf.quoted > 1 ? 's' : ''}`],
    ['bg-accent', perf.booked, `réservation${perf.booked > 1 ? 's' : ''}`],
  ];
  return (
    <div className="flex items-center gap-5 max-md:gap-3.5">
      <div
        className="flex size-36 shrink-0 items-center justify-center rounded-full max-md:size-28"
        style={{ background: ring }}
        role="img"
        aria-label={
          rate === null ? 'Taux de réponse : pas encore de demande' : `Taux de réponse : ${rate} %`
        }
      >
        <div className="flex size-28 flex-col items-center justify-center rounded-full bg-card text-center max-md:size-[88px]">
          <span className="text-[28px] leading-none font-black max-md:text-[22px]">
            {rate === null ? '–' : `${rate} %`}
          </span>
          <span className="mt-1 text-xs font-bold text-muted-foreground max-md:text-[10px]">
            Taux de réponse
          </span>
        </div>
      </div>
      <ul className="min-w-0 flex-1">
        {rows.map(([dot, value, label]) => (
          <li
            key={label}
            className="flex items-center gap-2.5 border-b border-[#f3e8dc] py-2 text-[15px] last:border-0"
          >
            <span aria-hidden className={cn('size-2.5 shrink-0 rounded-full', dot)} />
            <span>
              <b className="font-black">{value}</b> {label}
            </span>
          </li>
        ))}
        {responseTimeHours !== undefined && (
          <li className="flex items-center gap-2.5 py-2 text-[15px]">
            <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-clay" />
            <span>
              Réponse en <b className="font-black">{responseTimeHours} h</b> en moyenne
            </span>
          </li>
        )}
      </ul>
    </div>
  );
}
