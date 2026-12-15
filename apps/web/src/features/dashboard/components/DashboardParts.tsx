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
  type EventType,
  type QuoteRequestSummary,
} from '@afro/common';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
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
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { RequestStatusBadge } from '@/features/quote-requests/components/RequestStatusBadge';

const CARD = 'rounded-[20px] border border-[#f1e5d8] bg-card shadow-card';

/** Une photo d'ambiance par type d'événement (la demande n'a pas de photo à elle). */
const EVENT_PHOTOS: Partial<Record<EventType, string>> = {
  wedding: '/images/hero/mariage-900.webp',
  birthday: '/images/hero/celebration-900.webp',
  corporate: '/images/hero/soiree.webp',
  baptism: '/images/hero/celebration.webp',
};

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
        'flex items-center gap-3.5 p-4 outline-none transition-[translate,border-color] duration-200 hover:-translate-y-px hover:border-primary/20 focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none lg:p-5',
      )}
    >
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-full',
          TONES[tone],
        )}
      >
        <Icon className="size-[22px]" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[28px] leading-none font-black tabular-nums">{value}</span>
        <span className="mt-1 text-[15px] leading-snug text-muted-foreground">{label}</span>
        {hint && HintIcon && (
          <span
            className={cn(
              'mt-1 flex items-center gap-1 text-[13px] font-extrabold whitespace-nowrap',
              hint.good ? 'text-success' : 'text-warning',
            )}
          >
            <HintIcon className="size-3.5" aria-hidden />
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
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
        to="/pro/agenda"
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
  children,
  className,
}: {
  id: string;
  title: string;
  link?: { to: string; label: string };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section role="region" aria-labelledby={id} className={cn(CARD, 'p-5 lg:px-6', className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={id} className="font-sans text-xl font-black">
          {title}
        </h2>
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
      {children}
    </section>
  );
}

/** Une demande récente : photo d'ambiance, type et invités, client, date, ville, statut. */
export function RecentRequestRow({ summary }: { summary: QuoteRequestSummary }) {
  const { request, client } = summary;
  const photo = EVENT_PHOTOS[request.eventType];
  const name = `${client.firstName} ${client.lastNameInitial}`;
  return (
    <article className="group relative flex items-center gap-4 border-t border-[#f3e8dc] py-3 first:border-t-0 first:pt-0">
      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary max-sm:hidden">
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
        <h3 className="font-sans text-[17px] font-black">
          <Link
            to={`/pro/demandes/${request.id}`}
            className="rounded outline-none after:absolute after:inset-0 focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {EVENT_TYPE_LABELS[request.eventType]}
            {request.guestCount ? ` · ${request.guestCount} invités` : ''}
          </Link>
        </h3>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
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
      <RequestStatusBadge request={request} side="provider" className="shrink-0 max-sm:hidden" />
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </article>
  );
}

/**
 * « Prochaines dates » : les 7 jours à partir d'aujourd'hui (point ocre = réservation, barré = jour bloqué),
 * puis la prochaine réservation.
 */
export function NextDates({ bookings, now }: { bookings: BookingSummary[]; now: Date }) {
  const today = toIsoDate(now);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const blocked = useMyUnavailabilities({ from: days[0]!, to: days[6]! }).data ?? [];
  const booked = new Set(bookings.map((s) => s.booking.eventDate));
  const blockedDays = new Set(blocked.map((u) => u.date));
  const next = bookings[0];
  const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' });
  const month = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <>
      <p className="mb-1 text-center text-[15px] font-black first-letter:uppercase">
        {month.format(new Date(`${today}T00:00:00Z`))}
      </p>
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
                  'relative flex size-11 items-center justify-center rounded-full text-base font-extrabold',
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
          Aucune réservation à venir.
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
    <div className="flex items-center gap-5">
      <div
        className="flex size-36 shrink-0 items-center justify-center rounded-full"
        style={{ background: ring }}
        role="img"
        aria-label={
          rate === null ? 'Taux de réponse : pas encore de demande' : `Taux de réponse : ${rate} %`
        }
      >
        <div className="flex size-28 flex-col items-center justify-center rounded-full bg-card text-center">
          <span className="text-[28px] leading-none font-black">
            {rate === null ? '–' : `${rate} %`}
          </span>
          <span className="mt-1 text-xs font-bold text-muted-foreground">Taux de réponse</span>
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
