import {
  ApiError,
  CLIENT_TYPE_LABELS,
  dayAvailability,
  daysToReply,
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
  Ellipsis,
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
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import {
  MOBILE_PAGE_HEADER_HEIGHT,
  MobileHeaderButton,
  MobilePageHeader,
} from '@/components/layout/MobilePageHeader';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { useInView } from '@/hooks/useInView';
import { useIsPhone } from '@/hooks/useIsPhone';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatInstantDayMonthYear } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { BookingPanel } from '@/features/bookings/components/BookingPanel';
import { FromProposalBadge } from '@/features/opportunities/components/FromProposalBadge';
import { QuoteCard } from '@/features/quotes/components/QuoteCard';
import { DeclineDialog } from '../components/DeclineDialog';
import { RequestStatusBadge } from '../components/RequestStatusBadge';
import { eventPhoto } from '../lib/eventPhotos';
import { SPACE_PATHS } from '../lib/spacePaths';

const CARD = 'rounded-[20px] border bg-card shadow-card';
const PATHS = SPACE_PATHS.provider;

/** « 10 déc. 2026 » */
/**
 * Le détail d'une demande côté prestataire (refonte du site, sprint 3, 15/12/2026, écran 3 de la maquette) :
 * en-tête photo, 6 cases (date, lieu, invités, budget, organisé par, ce jour-là), le message du client, les devis
 * et la réservation ; à droite, les actions (envoyer un devis, poser une question, refuser), le client et le suivi.
 * Le client garde `RequestDetailPage`.
 *
 * Téléphone (sprint T3, 17/12/2026, maquette `maquette-espace-pro/telephone-detail/`) : sans barre d'onglets ni fil
 * d'Ariane ; la photo touche les bords et le haut de l'écran, avec l'en-tête de page (`MobilePageHeader` : retour,
 * « ⋯ », titre quand la photo est passée) ; les actions dans une barre collée en bas, « Refuser » dans le menu « ⋯ ».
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
  const isPhone = useIsPhone();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [declining, setDeclining] = useState(false);
  // Le h1 passé sous l'en-tête fixe du téléphone : le titre s'affiche au centre de l'en-tête.
  const [titleRef, titleInView] = useInView<HTMLHeadingElement>(
    `-${MOBILE_PAGE_HEADER_HEIGHT}px 0px 0px 0px`,
  );
  // Retour : la page précédente (la liste, à son onglet) ; arrivé directement, « Demandes reçues ».
  const goBack = () => void (location.key === 'default' ? navigate(PATHS.requests) : navigate(-1));

  return (
    <article
      aria-labelledby="request-title"
      className="flex flex-col gap-5 max-md:gap-3 max-md:pb-24"
    >
      {isPhone && (
        <>
          <MobilePageHeader
            title={title}
            showTitle={!titleInView}
            onBack={goBack}
            backLabel="Retour aux demandes"
            actions={
              <MobileHeaderButton aria-label="Plus d’actions" onClick={() => setMenuOpen(true)}>
                <Ellipsis className="size-5" strokeWidth={2.2} aria-hidden />
              </MobileHeaderButton>
            }
          />
          <PhoneMenu
            open={menuOpen}
            onOpenChange={setMenuOpen}
            details={details}
            onDecline={() => {
              setMenuOpen(false);
              setDeclining(true);
            }}
          />
          {request.status === 'pending' && (
            <DeclineDialog
              requestId={request.id}
              trigger={null}
              open={declining}
              onOpenChange={setDeclining}
            />
          )}
          <PhoneActionBar details={details} />
        </>
      )}
      {!isPhone && (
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
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* En-tête photo */}
          {/* Téléphone : la photo touche les bords et le haut de l'écran (on annule les marges de la page), sous
              l'en-tête fixe. */}
          <header className="relative isolate overflow-hidden rounded-[20px] bg-sidebar text-white max-md:-mx-4 max-md:-mt-6 max-md:rounded-none">
            {photo && (
              <img src={photo} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
            )}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/45 to-black/10 max-md:bg-gradient-to-b max-md:from-black/35 max-md:via-black/0 max-md:to-black/85" />
            <div className="flex min-h-44 flex-col justify-end gap-1.5 p-6 max-md:min-h-[300px] max-md:px-[18px] max-md:pb-[18px]">
              {flag?.kind === 'expiring' ? (
                <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white px-3 py-1 text-xs font-bold text-destructive">
                  <span aria-hidden className="size-1.5 rounded-full bg-current" />
                  {flag.label}
                </span>
              ) : (
                <RequestStatusBadge request={request} side="provider" className="self-start" />
              )}
              <FromProposalBadge requestId={request.id} className="self-start bg-white" />
              <h1
                ref={titleRef}
                id="request-title"
                className="font-display text-3xl font-bold max-md:font-sans max-md:text-[25px] max-md:leading-tight max-md:font-black"
              >
                {title}
              </h1>
              <p className="flex flex-wrap gap-x-5 text-sm text-white/85 max-md:text-[13px]">
                <span>Demande reçue le {formatDateTime(request.createdAt)}</span>
                {offering && <span>Formule demandée : {offering.title}</span>}
              </p>
            </div>
          </header>

          {/* Les 6 cases */}
          <dl className="grid grid-cols-2 gap-3 max-md:gap-2 xl:grid-cols-3">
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
          {isPhone && <Deadline request={request} now={now} />}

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

          <section aria-labelledby="message-title" className={cn(CARD, 'p-5 max-md:p-4')}>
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
          {!isPhone && <Actions details={details} now={now} />}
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
    <div className="rounded-2xl bg-secondary/70 px-4 py-3 max-md:border max-md:border-[#f1e5d8] max-md:bg-card max-md:px-3 max-md:py-2.5">
      <dt className="flex items-center gap-1.5 text-sm text-muted-foreground max-md:text-xs max-md:font-bold">
        <Icon aria-hidden className="size-4" />
        {label}
      </dt>
      <dd className={cn('mt-0.5 font-bold max-md:text-[14.5px] max-md:font-black', valueClassName)}>
        {children}
      </dd>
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

  return (
    <section aria-label="Que faire ?" className={cn(CARD, 'flex flex-col gap-3 p-5')}>
      <Deadline request={request} now={now} />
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

/** « Plus que 5 jours pour répondre » (demande en attente seulement). */
function Deadline({ request, now }: { request: QuoteRequestDetails['request']; now: Date }) {
  const daysLeft = daysToReply(request, now);
  if (daysLeft === null) return null;
  return (
    <p
      className={cn(
        'flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold max-md:rounded-[14px]',
        daysLeft <= 2 ? 'bg-red-50 text-destructive' : 'bg-warning-muted text-warning',
      )}
    >
      <Hourglass aria-hidden className="size-4 shrink-0" />
      {daysLeft <= 1 ? 'Dernier jour pour répondre' : `Plus que ${daysLeft} jours pour répondre`}
    </p>
  );
}

/**
 * Téléphone : la barre d'action collée en bas (à la place des onglets) : « Envoyer un devis » et une bulle pour
 * « Poser une question » ; une fois la demande fermée, « Ouvrir la conversation » seul.
 */
function PhoneActionBar({ details }: { details: QuoteRequestDetails }) {
  const { request, quotes, conversationId } = details;
  const isOpen = isQuoteRequestOpen(request.status);
  const isPending = request.status === 'pending';
  const conversation = `${PATHS.messages}/${conversationId}`;
  return (
    <div
      data-testid="request-action-bar"
      className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-[#f1e5d8] bg-background/97 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_18px_rgb(43_26_18/0.06)]"
    >
      {isOpen ? (
        <>
          <Button
            asChild
            variant="secondary"
            className="h-12 w-13 shrink-0 rounded-[14px] bg-muted p-0"
          >
            <Link
              to={conversation}
              aria-label={isPending ? 'Poser une question' : 'Ouvrir la conversation'}
            >
              <MessageCircle aria-hidden className="size-5" />
            </Link>
          </Button>
          <Button asChild className="h-12 flex-1 rounded-[14px] text-[15.5px] font-black">
            <Link to={`${PATHS.requests}/${request.id}/devis`}>
              <FilePlus2 aria-hidden />
              {quotes.length === 0 ? 'Envoyer un devis' : 'Nouvelle version du devis'}
            </Link>
          </Button>
        </>
      ) : (
        <Button asChild className="h-12 flex-1 rounded-[14px] text-[15.5px] font-black">
          <Link to={conversation}>
            <MessageCircle aria-hidden />
            Ouvrir la conversation
          </Link>
        </Button>
      )}
    </div>
  );
}

/** Téléphone : le menu « ⋯ » (panneau du bas) : question, devis et « Refuser la demande ». */
function PhoneMenu({
  open,
  onOpenChange,
  details,
  onDecline,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  details: QuoteRequestDetails;
  onDecline: () => void;
}) {
  const { request, quotes, conversationId } = details;
  const isOpen = isQuoteRequestOpen(request.status);
  const isPending = request.status === 'pending';
  const item =
    'flex min-h-12 w-full items-center gap-3 rounded-[14px] bg-card px-3.5 text-[15.5px] font-extrabold shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring';
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-auto">
        <div className="flex flex-col gap-2 px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerTitle className="sr-only">Plus d’actions</DrawerTitle>
          <DrawerDescription className="sr-only">Les actions sur cette demande.</DrawerDescription>
          <Link to={`${PATHS.messages}/${conversationId}`} className={item}>
            <MessageCircle aria-hidden className="size-5" />
            {isPending ? 'Poser une question' : 'Ouvrir la conversation'}
          </Link>
          {isOpen && (
            <Link to={`${PATHS.requests}/${request.id}/devis`} className={item}>
              <FilePlus2 aria-hidden className="size-5" />
              {quotes.length === 0 ? 'Envoyer un devis' : 'Nouvelle version du devis'}
            </Link>
          )}
          {isPending && (
            <button type="button" onClick={onDecline} className={cn(item, 'text-destructive')}>
              <X aria-hidden className="size-5" />
              Refuser la demande
            </button>
          )}
        </div>
      </DrawerContent>
    </Drawer>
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
    <section
      aria-label="Le client"
      className={cn(CARD, 'flex items-center gap-3.5 p-5 max-md:p-4')}
    >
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
    <section aria-labelledby="steps-title" className={cn(CARD, 'p-5 max-md:p-4')}>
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
              {step.at && <>{formatInstantDayMonthYear(step.at)} · </>}
              {step.label}
              {step.state === 'current' && <span className="sr-only"> (en cours)</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
