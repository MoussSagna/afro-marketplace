import {
  ApiError,
  CLIENT_TYPE_LABELS,
  dayAvailability,
  formatDateTime,
  formatEventDate,
  isQuoteRequestOpen,
  pendingRequestFlag,
  requestBudgetLabel,
  requestSteps,
  requestTitle,
  useMyProviderProfile,
  useMyUnavailabilities,
  useQuoteRequest,
  useQuoteRequests,
  type DayAvailability,
  type QuoteRequestDetails,
  type RequestStep,
} from '@afro/common';
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  FilePlus2,
  Hourglass,
  MapPin,
  MessageCircle,
  User,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { BookingPanel } from '@/features/bookings/components/BookingPanel';
import { QuoteCard } from '@/features/quotes/components/QuoteCard';
import { DeclineDialog } from '../components/DeclineDialog';
import { RequestStatusBadge } from '../components/RequestStatusBadge';
import { eventPhoto } from '../lib/eventPhotos';
import { SPACE_PATHS } from '../lib/spacePaths';

const CARD = 'rounded-[20px] border bg-card shadow-card';
const PATHS = SPACE_PATHS.provider;
const DAY_MS = 86_400_000;

/** « 10 déc. 2026 » */
const shortDay = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/**
 * Le détail d'une demande côté prestataire (refonte du site, sprint 3, 15/12/2026, écran 3 de la maquette) :
 * en-tête photo, 6 cases (date, lieu, invités, budget, organisé par, ce jour-là), le message du client, les devis
 * et la réservation ; à droite, les actions (envoyer un devis, poser une question, refuser), le client et le suivi.
 * Le client garde `RequestDetailPage`.
 */
export function ProRequestDetailPage({ now: fixedNow }: { now?: Date }) {
  const [now] = useState(() => fixedNow ?? new Date());
  const { id = '' } = useParams();
  const details = useQuoteRequest(id);
  usePageMeta('Détail de la demande');

  if (details.isPending) {
    return (
      <div className="flex flex-col gap-4" role="status" aria-label="Chargement">
        <Skeleton className="h-6 w-72" />
        <Skeleton className="h-44 rounded-[20px]" />
        <Skeleton className="h-40 rounded-[20px]" />
      </div>
    );
  }
  if (details.isError) {
    if (details.error instanceof ApiError && details.error.status === 404) return <NotFoundPage />;
    return (
      <p role="alert" className="rounded-lg bg-red-50 p-4 text-destructive">
        Impossible de charger cette demande. Réessaie dans un instant.
      </p>
    );
  }
  return <Detail details={details.data} now={now} />;
}

function Detail({ details, now }: { details: QuoteRequestDetails; now: Date }) {
  const { request, client, quotes, booking } = details;
  const name = `${client.firstName} ${client.lastNameInitial}`;
  const title = requestTitle(request, client);
  const myProfile = useMyProviderProfile();
  const offering = myProfile.data?.offerings.find((o) => o.id === request.offeringId);
  const flag = pendingRequestFlag(request, now);
  const photo = eventPhoto(request.eventType, '/images/hero/celebration-900.webp');

  return (
    <article aria-labelledby="request-title" className="flex flex-col gap-5">
      <nav aria-label="Fil d’Ariane" className="text-sm font-semibold">
        <ol className="flex items-center gap-2">
          <li>
            <Link
              to={PATHS.requests}
              className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
            >
              <ArrowLeft aria-hidden className="size-4" />
              Demandes reçues
            </Link>
          </li>
          <li aria-hidden className="text-muted-foreground">
            /
          </li>
          <li aria-current="page">{name}</li>
        </ol>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* En-tête photo */}
          <header className="relative isolate overflow-hidden rounded-[20px] bg-sidebar text-white">
            {photo && (
              <img src={photo} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
            )}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
            <div className="flex min-h-44 flex-col justify-end gap-1.5 p-6">
              {flag?.kind === 'expiring' ? (
                <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white px-3 py-1 text-xs font-bold text-destructive">
                  <span aria-hidden className="size-1.5 rounded-full bg-current" />
                  {flag.label}
                </span>
              ) : (
                <RequestStatusBadge request={request} side="provider" className="self-start" />
              )}
              <h1 id="request-title" className="font-display text-3xl font-bold">
                {title}
              </h1>
              <p className="flex flex-wrap gap-x-5 text-sm text-white/85">
                <span>Demande reçue le {formatDateTime(request.createdAt)}</span>
                {offering && <span>Formule demandée : {offering.title}</span>}
              </p>
            </div>
          </header>

          {/* Les 6 cases */}
          <dl className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            <InfoTile icon={CalendarDays} label="Date">
              {formatEventDate(request.eventDate)}
            </InfoTile>
            <InfoTile icon={MapPin} label="Lieu">
              {request.eventCity} ({request.eventPostalCode})
            </InfoTile>
            <InfoTile icon={Users} label="Invités">
              {request.guestCount ? `${request.guestCount} personnes` : 'Non précisé'}
            </InfoTile>
            <InfoTile icon={Wallet} label="Budget">
              {requestBudgetLabel(request)}
            </InfoTile>
            <InfoTile icon={User} label="Organisé">
              {CLIENT_TYPE_LABELS[request.clientType]}
            </InfoTile>
            <DayTile date={request.eventDate} ownBookingId={booking?.id} />
          </dl>

          {request.status === 'declined' && request.declineReason && (
            <p className="rounded-2xl bg-muted p-4 text-sm">
              <strong>Ton motif de refus :</strong> {request.declineReason}
            </p>
          )}
          {request.status === 'expired' && (
            <p className="rounded-2xl bg-muted p-4 text-sm">
              Cette demande a expiré : elle est restée sans réponse pendant 7 jours.
            </p>
          )}

          <section aria-labelledby="message-title" className={cn(CARD, 'p-5')}>
            <h2 id="message-title" className="mb-3 font-sans text-lg font-bold">
              Son message
            </h2>
            <blockquote className="rounded-r-xl border-l-4 border-ochre bg-accent/10 px-4 py-3 whitespace-pre-line">
              {request.message}
            </blockquote>
          </section>

          {booking && <BookingPanel booking={booking} side="provider" />}

          {quotes.length > 0 && (
            <section aria-labelledby="quotes-title" className="flex flex-col gap-3">
              <h2 id="quotes-title" className="font-sans text-lg font-bold">
                Tes devis
              </h2>
              {/* La version la plus récente en premier. */}
              {[...quotes].reverse().map((quote) => (
                <QuoteCard key={quote.id} quote={quote} />
              ))}
            </section>
          )}
        </div>

        <aside aria-label="Actions et suivi" className="flex flex-col gap-4 lg:sticky lg:top-6">
          <Actions details={details} now={now} />
          <ClientCard clientId={client.id} name={name} avatarUrl={client.avatarUrl} />
          <Steps steps={requestSteps(request, quotes, booking)} />
        </aside>
      </div>
    </article>
  );
}

function InfoTile({
  icon: Icon,
  label,
  children,
  valueClassName,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl bg-secondary/70 px-4 py-3">
      <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Icon aria-hidden className="size-4" />
        {label}
      </dt>
      <dd className={cn('mt-0.5 font-bold', valueClassName)}>{children}</dd>
    </div>
  );
}

const DAY_TONES: Record<DayAvailability['kind'], string> = {
  free: 'text-success',
  partly: 'text-warning',
  full: 'text-destructive',
  blocked: 'text-destructive',
};

/** « Ce jour-là » : lu dans l'agenda (jours bloqués et réservations à cette date). */
function DayTile({ date, ownBookingId }: { date: string; ownBookingId?: string }) {
  const unavailabilities = useMyUnavailabilities({ from: date, to: date });
  const profile = useMyProviderProfile();
  const ready = unavailabilities.isSuccess && profile.isSuccess;
  const day =
    ready &&
    dayAvailability(
      unavailabilities.data,
      date,
      profile.data.profile.maxBookingsPerDay,
      ownBookingId,
    );
  return (
    <InfoTile
      icon={CalendarCheck}
      label="Ce jour-là"
      valueClassName={day ? DAY_TONES[day.kind] : undefined}
    >
      {day ? day.label : '…'}
    </InfoTile>
  );
}

/** Les actions, selon le statut : envoyer un devis, poser une question, refuser. */
function Actions({ details, now }: { details: QuoteRequestDetails; now: Date }) {
  const { request, quotes, conversationId } = details;
  const isOpen = isQuoteRequestOpen(request.status);
  const isPending = request.status === 'pending';
  const daysLeft = Math.ceil((new Date(request.expiresAt).getTime() - now.getTime()) / DAY_MS);

  return (
    <section aria-label="Que faire ?" className={cn(CARD, 'flex flex-col gap-3 p-5')}>
      {isPending && daysLeft > 0 && (
        <p
          className={cn(
            'flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold',
            daysLeft <= 2 ? 'bg-red-50 text-destructive' : 'bg-warning-muted text-warning',
          )}
        >
          <Hourglass aria-hidden className="size-4 shrink-0" />
          {daysLeft <= 1
            ? 'Dernier jour pour répondre'
            : `Plus que ${daysLeft} jours pour répondre`}
        </p>
      )}
      {isOpen && (
        <Button asChild size="lg" className="h-11 rounded-xl font-bold">
          <Link to={`${PATHS.requests}/${request.id}/devis`}>
            <FilePlus2 aria-hidden />
            {quotes.length === 0 ? 'Envoyer un devis' : 'Nouvelle version du devis'}
          </Link>
        </Button>
      )}
      <Button asChild size="lg" variant="secondary" className="h-11 rounded-xl font-bold">
        <Link to={`${PATHS.messages}/${conversationId}`}>
          <MessageCircle aria-hidden />
          {isPending ? 'Poser une question' : 'Ouvrir la conversation'}
        </Link>
      </Button>
      {isPending && (
        <DeclineDialog
          requestId={request.id}
          trigger={
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-xl font-bold text-destructive hover:text-destructive"
            >
              <X aria-hidden />
              Refuser la demande
            </Button>
          }
        />
      )}
    </section>
  );
}

/** Le client : prénom, initiale et son historique avec ce prestataire. */
function ClientCard({
  clientId,
  name,
  avatarUrl,
}: {
  clientId: string;
  name: string;
  avatarUrl?: string;
}) {
  const requests = useQuoteRequests('provider').data ?? [];
  const mine = requests.filter((s) => s.client.id === clientId);
  const booked = mine.filter((s) => s.request.status === 'accepted').length;
  return (
    <section aria-label="Le client" className={cn(CARD, 'flex items-center gap-3.5 p-5')}>
      <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-lg font-bold text-primary">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="size-full object-cover" />
        ) : (
          <span aria-hidden>{name.charAt(0)}</span>
        )}
      </span>
      <div className="min-w-0">
        <p className="font-bold">{name}</p>
        {mine.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {mine.length} demande{mine.length > 1 ? 's' : ''} avec toi · {booked} réservation
            {booked > 1 ? 's' : ''}
          </p>
        )}
      </div>
    </section>
  );
}

const STEP_DOTS: Record<RequestStep['state'], string> = {
  done: 'bg-ochre',
  current: 'bg-ochre ring-4 ring-accent/30',
  todo: 'bg-muted-foreground/40',
  stopped: 'bg-destructive',
};

/** Le suivi de la demande, étape par étape. */
function Steps({ steps }: { steps: RequestStep[] }) {
  return (
    <section aria-labelledby="steps-title" className={cn(CARD, 'p-5')}>
      <h2 id="steps-title" className="mb-3 font-sans text-lg font-bold">
        Suivi
      </h2>
      <ol className="flex flex-col gap-3">
        {steps.map((step) => (
          <li
            key={step.label}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className={cn(
              'flex items-center gap-3 text-sm',
              step.state === 'todo' ? 'text-muted-foreground' : 'font-semibold',
              step.state === 'stopped' && 'text-destructive',
            )}
          >
            <span
              aria-hidden
              className={cn('size-2.5 shrink-0 rounded-full', STEP_DOTS[step.state])}
            />
            <span>
              {step.at && <>{shortDay.format(new Date(step.at))} · </>}
              {step.label}
              {step.state === 'current' && <span className="sr-only"> (en cours)</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
