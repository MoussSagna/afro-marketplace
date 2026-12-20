import {
  EVENT_TYPE_LABELS,
  formatPrice,
  isQuoteRequestOpen,
  useCategories,
  useConversations,
  useMarkConversationRead,
  useMessages,
  useQuoteRequest,
  type Side,
} from '@afro/common';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  EllipsisVertical,
  FileText,
  MapPin,
  PartyPopper,
  ReceiptText,
  Store,
  UsersRound,
} from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { RequestStatusBadge } from '@/features/quote-requests/components/RequestStatusBadge';
import { requestStatusDisplay } from '@/features/quote-requests/lib/requestStatus';
import { SPACE_PATHS } from '@/features/quote-requests/lib/spacePaths';
import { formatDayMonthYear, formatDayShortWithYear } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { useSessionStore } from '@/stores/session';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';
import { ProPhoneStatusStrip, ProPhoneThreadHeader } from './ProPhoneThreadParts';
import { messageDayLabel } from '../lib/conversationFilters';
import { initialsOf } from '@/lib/initials';
import { faceColor } from '../lib/faces';
import { useConversationActions } from '../lib/useConversationSelection';

/** « mer. 10 févr. 2027 » : la date de l'événement, courte pour tenir dans l'en-tête sur téléphone. */
/**
 * Le fil d'une conversation : en-tête (demande liée), messages, zone d'écriture.
 * Sur téléphone (maquette du 10/12/2026) : en-tête blanc (retour, avatar, nom, « catégorie · ville », fiche
 * du prestataire), carte de la demande liée, séparateurs de jour (« Hier », « Aujourd'hui »).
 * Mise en page en colonne flexible : en-tête et zone d'écriture à hauteur fixe, la liste des messages
 * prend le reste et est la SEULE zone qui défile (verticalement).
 */
export function ConversationThread({
  side,
  conversationId,
}: {
  side: Side;
  conversationId: string;
}) {
  const userId = useSessionStore((state) => state.user?.id);
  const [searchParams] = useSearchParams();
  const conversations = useConversations(side);
  const summary = conversations.data?.find((c) => c.conversation.id === conversationId);
  const messages = useMessages(conversationId);
  const request = useQuoteRequest(summary?.conversation.quoteRequestId ?? '');
  const markRead = useMarkConversationRead();
  const listRef = useRef<HTMLDivElement>(null);
  const paths = SPACE_PATHS[side];
  const isPhone = useIsPhone();
  // Ordinateur et tablette, les deux espaces (espace pro au sprint 7, 16/12/2026 ; client le 20/12/2026) :
  // en-tête avec l'événement, carte de la demande dans le fil, séparateurs de jour, menu « ⋮ » de la conversation.
  const desktop = !isPhone;
  // Séparateurs de jour en pastille, carte de la demande sous le 1er message, bouton d'envoi orange : sur
  // ordinateur pour tous, et sur téléphone pour le prestataire (sprint T6, 17/12/2026).
  const proThread = side === 'provider' || desktop;
  const categories = useCategories();

  // À l'ouverture, et dès qu'un nouveau message arrive : la conversation est lue.
  const unreadCount = summary?.unreadCount ?? 0;
  const { mutate: markAsRead } = markRead;
  useEffect(() => {
    if (unreadCount > 0) markAsRead(conversationId);
  }, [conversationId, unreadCount, markAsRead]);

  // On descend en bas du fil quand un message arrive. On fait défiler la liste elle-même
  // (et non `scrollIntoView`, qui ferait aussi défiler toute la page sur téléphone).
  const messageCount = messages.data?.length ?? 0;
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messageCount]);

  if (conversations.isSuccess && !summary) {
    return (
      <p role="alert" className="p-6 text-muted-foreground">
        Cette conversation est introuvable.
      </p>
    );
  }

  const name =
    summary &&
    (side === 'client'
      ? summary.providerName
      : `${summary.otherParticipant.firstName} ${summary.otherParticipant.lastNameInitial}`);
  const quoteRequest = request.data?.request;
  // Côté client : la photo et le badge du prestataire ; côté prestataire : l'avatar du client.
  const avatarUrl =
    side === 'client' ? request.data?.provider.coverUrl : summary?.otherParticipant.avatarUrl;
  const verified = side === 'client' && request.data?.provider.isProVerified;
  // « Traiteur · Paris » : la catégorie et la ville du prestataire, si elles sont déjà là.
  const provider = side === 'client' ? request.data?.provider : undefined;
  const category = provider && categories.data?.find((c) => c.id === provider.categoryIds[0]);
  const subtitle = provider ? [category?.name, provider.city].filter(Boolean).join(' · ') : '';
  // « 120 invités · Devis reçu : 1 450 € » : invités, puis le statut (avec le montant du dernier devis).
  const latestQuote = request.data?.latestQuote;
  const requestDetails = quoteRequest
    ? [
        quoteRequest.guestCount && `${quoteRequest.guestCount} invités`,
        `${requestStatusDisplay(quoteRequest, side).label}${
          quoteRequest.status === 'quoted' && latestQuote
            ? ` : ${formatPrice(latestQuote.totalAmount)}`
            : ''
        }`,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  const isClosed =
    quoteRequest !== undefined &&
    !isQuoteRequestOpen(quoteRequest.status) &&
    quoteRequest.status !== 'accepted';

  return (
    <section
      aria-label={name ? `Conversation avec ${name}` : 'Conversation'}
      className="flex h-full min-h-0 flex-col"
    >
      {isPhone && side === 'provider' && summary ? (
        <ProPhoneThreadHeader
          name={name}
          personId={summary.otherParticipant.id}
          avatarUrl={avatarUrl}
          request={quoteRequest}
          conversationId={conversationId}
          archived={summary.archived}
        />
      ) : isPhone ? (
        <PhoneThreadHeader
          name={name}
          avatarUrl={avatarUrl}
          verified={Boolean(verified)}
          subtitle={subtitle}
          backTo={paths.messages}
          profileTo={
            side === 'client' && request.data
              ? `/prestataires/${request.data.provider.slug}`
              : undefined
          }
        />
      ) : desktop && summary ? (
        <DesktopThreadHeader
          side={side}
          verified={Boolean(verified)}
          name={name ?? ''}
          personId={summary.otherParticipant.id}
          avatarUrl={avatarUrl}
          request={quoteRequest}
          requestTo={quoteRequest && `${paths.requests}/${quoteRequest.id}`}
          conversationId={conversationId}
          archived={summary.archived}
        />
      ) : (
        <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-3 py-3 sm:flex-nowrap sm:px-5">
          <Link
            to={paths.messages}
            className="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-full text-primary outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring md:hidden"
            aria-label="Retour aux conversations"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <Avatar className="size-10 shrink-0 sm:size-12">
            {avatarUrl && <AvatarImage src={avatarUrl} alt="" className="object-cover" />}
            <AvatarFallback>{name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="flex min-w-0 items-center gap-1.5 font-sans text-base font-semibold sm:text-lg">
              {name ? <span className="truncate">{name}</span> : <Skeleton className="h-5 w-40" />}
              {verified && (
                <span title="Pro vérifié" className="inline-flex shrink-0">
                  <BadgeCheck
                    aria-hidden
                    className="size-5 fill-ochre text-white"
                    strokeWidth={2.2}
                  />
                  <span className="sr-only">Pro vérifié</span>
                </span>
              )}
            </h2>
            {quoteRequest && (
              <p className="truncate text-sm text-muted-foreground first-letter:uppercase">
                {EVENT_TYPE_LABELS[quoteRequest.eventType]} ·{' '}
                {formatDayShortWithYear(quoteRequest.eventDate)}
              </p>
            )}
          </div>
          {quoteRequest && (
            // Téléphone : sur une 2ᵉ ligne, sous l'en-tête ; grand écran : à droite.
            <div className="flex basis-full flex-wrap items-center gap-x-3 gap-y-1 sm:basis-auto sm:flex-col sm:flex-nowrap sm:items-end sm:gap-1">
              <RequestStatusBadge request={quoteRequest} side={side} />
              <Link
                to={`${paths.requests}/${quoteRequest.id}`}
                className="rounded-sm text-sm font-medium whitespace-nowrap text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                Voir la demande
              </Link>
            </div>
          )}
        </header>
      )}

      {isPhone && side === 'provider' && quoteRequest && (
        <ProPhoneStatusStrip request={quoteRequest} quoteAmount={latestQuote?.totalAmount} />
      )}

      {isPhone && side === 'client' && quoteRequest && (
        <Link
          to={`${paths.requests}/${quoteRequest.id}`}
          className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-card px-3.5 py-3 text-foreground shadow-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning-muted text-warning"
          >
            <FileText className="size-5" strokeWidth={2} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-bold first-letter:uppercase">
              {EVENT_TYPE_LABELS[quoteRequest.eventType]} ·{' '}
              {formatDayShortWithYear(quoteRequest.eventDate)}
            </span>
            <span className="truncate text-[13px] text-muted-foreground">{requestDetails}</span>
          </span>
          <span className="shrink-0 text-[13px] font-extrabold text-primary">
            Voir<span className="sr-only"> la demande</span>
          </span>
        </Link>
      )}

      {searchParams.get('envoyee') === '1' && (
        <p
          role="status"
          className="m-3 flex items-center gap-2 rounded-lg bg-success-muted p-3 text-sm text-success"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          <span>
            Ta demande est envoyée ! Le prestataire te répondra ici. Tu retrouveras aussi cette
            demande dans{' '}
            {isPhone ? (
              // Téléphone : pas de rangée d'onglets en haut, donc un vrai lien vers « Mes demandes ».
              <Link
                to={paths.requests}
                className="rounded-sm font-bold underline underline-offset-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                « Mes demandes »
              </Link>
            ) : (
              '« Mes demandes »'
            )}
            .
          </span>
        </p>
      )}

      <div ref={listRef} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-5">
        {messages.isPending && <Skeleton className="h-24 rounded-xl" />}
        {messages.isError && (
          <p role="alert" className="text-sm text-destructive">
            Impossible de charger les messages.
          </p>
        )}
        {messages.isSuccess && (
          <ol className="flex flex-col gap-3" aria-label="Messages">
            {messages.data.map((message, index) => {
              const day = messageDayLabel(message.createdAt);
              const previous = messages.data[index - 1];
              const newDay =
                (isPhone || desktop) && (!previous || messageDayLabel(previous.createdAt) !== day);
              return (
                <Fragment key={message.id}>
                  {newDay && (
                    <li
                      data-day-separator
                      className={cn(
                        'my-1 self-center text-xs font-bold text-muted-foreground',
                        proThread && 'rounded-full bg-muted px-3.5 py-1 text-[13px] font-extrabold',
                      )}
                    >
                      {day}
                    </li>
                  )}
                  <MessageBubble
                    message={message}
                    isMine={message.senderId === userId}
                    timeOnly={isPhone || desktop}
                    pro={proThread}
                  />
                  {proThread && index === 0 && quoteRequest && (
                    <RequestCard
                      side={side}
                      request={quoteRequest}
                      to={`${paths.requests}/${quoteRequest.id}`}
                      quoteAmount={latestQuote?.totalAmount}
                    />
                  )}
                </Fragment>
              );
            })}
          </ol>
        )}
      </div>

      {isClosed ? (
        <p className="border-t bg-muted p-4 text-center text-sm text-muted-foreground">
          Cette demande est close : la conversation est fermée.
        </p>
      ) : (
        <MessageComposer conversationId={conversationId} accent={proThread} />
      )}
    </section>
  );
}

/** L'en-tête du fil sur téléphone : blanc, fixe en haut de l'écran (le fil défile dessous). */
function PhoneThreadHeader({
  name,
  avatarUrl,
  verified,
  subtitle,
  backTo,
  profileTo,
}: {
  name: string | undefined;
  avatarUrl: string | undefined;
  verified: boolean;
  subtitle: string;
  backTo: string;
  profileTo: string | undefined;
}) {
  return (
    <header className="flex shrink-0 items-center gap-2.5 border-b bg-card px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5">
      <Link
        to={backTo}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        aria-label="Retour aux conversations"
      >
        <ArrowLeft className="size-6" strokeWidth={2.2} aria-hidden />
      </Link>
      <Avatar className="size-[42px] shrink-0">
        {avatarUrl && <AvatarImage src={avatarUrl} alt="" className="object-cover" />}
        <AvatarFallback className="bg-secondary font-extrabold text-primary">
          {name?.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="flex min-w-0 items-center gap-1 font-sans text-base font-extrabold">
          {name ? <span className="truncate">{name}</span> : <Skeleton className="h-5 w-32" />}
          {verified && (
            <span title="Pro vérifié" className="inline-flex shrink-0">
              <BadgeCheck
                aria-hidden
                className="size-4.5 fill-primary text-white"
                strokeWidth={2.2}
              />
              <span className="sr-only">Pro vérifié</span>
            </span>
          )}
        </h2>
        {subtitle && <p className="truncate text-[13px] text-muted-foreground">{subtitle}</p>}
      </div>
      {profileTo && (
        <Link
          to={profileTo}
          aria-label="Voir la fiche du prestataire"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <Store className="size-5" strokeWidth={2.2} aria-hidden />
        </Link>
      )}
    </header>
  );
}

/** « lun. 12 janv. 2027 » sans le jour : « 12 janv. 2027 ». */
type ThreadRequest = NonNullable<ReturnType<typeof useQuoteRequest>['data']>['request'];

/**
 * L'en-tête du fil sur ordinateur (espace pro au sprint 7, client le 20/12/2026) : la personne (le client, ou le
 * prestataire avec son badge « Pro vérifié »), puis l'événement (type, date, invités, ville) à la place d'un
 * statut « En ligne » ; « Voir la demande » et le menu « ⋮ » (non lue, archiver).
 */
function DesktopThreadHeader({
  side,
  verified,
  name,
  personId,
  avatarUrl,
  request,
  requestTo,
  conversationId,
  archived,
}: {
  side: Side;
  verified: boolean;
  name: string;
  personId: string;
  avatarUrl: string | undefined;
  request: ThreadRequest | undefined;
  requestTo: string | undefined;
  conversationId: string;
  archived: boolean;
}) {
  const navigate = useNavigate();
  const { search } = useLocation();
  // Après « Non lue » ou « Archiver », on revient à la liste (sinon le fil la remarquerait aussitôt comme lue).
  const actions = useConversationActions(() =>
    navigate({ pathname: SPACE_PATHS[side].messages, search }),
  );
  return (
    <header className="flex items-center gap-3.5 border-b px-5 py-4">
      <Avatar className="size-14 shrink-0">
        {avatarUrl && <AvatarImage src={avatarUrl} alt="" className="object-cover" />}
        <AvatarFallback className={cn('text-lg font-black text-white', faceColor(personId))}>
          {initialsOf(name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <h2 className="flex min-w-0 items-center gap-1.5 font-sans text-xl font-black">
          <span className="truncate">{name}</span>
          {verified && (
            <span title="Pro vérifié" className="inline-flex shrink-0">
              <BadgeCheck aria-hidden className="size-5 fill-ochre text-white" strokeWidth={2.2} />
              <span className="sr-only">Pro vérifié</span>
            </span>
          )}
        </h2>
        {request && (
          <p className="mt-0.5 flex flex-wrap gap-x-3.5 gap-y-0.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <PartyPopper className="size-4" aria-hidden />
              {EVENT_TYPE_LABELS[request.eventType]}
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CalendarDays className="size-4" aria-hidden />
              {formatDayMonthYear(request.eventDate)}
            </span>
            {request.guestCount && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <UsersRound className="size-4" aria-hidden />
                {request.guestCount} invités
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <MapPin className="size-4" aria-hidden />
              {request.eventCity}
            </span>
          </p>
        )}
      </div>
      {requestTo && (
        <Link
          to={requestTo}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#fdeee0] px-4 max-lg:w-11 max-lg:justify-center max-lg:px-0 text-sm font-extrabold whitespace-nowrap text-[#a24d12] transition-colors outline-none hover:bg-[#fbe2cc] focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <FileText className="size-4" aria-hidden />
          {/* Tablette : l'icône seule, pour laisser la place au nom et à l'événement. */}
          <span className="max-lg:sr-only">Voir la demande</span>
        </Link>
      )}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label="Options de la conversation"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <EllipsisVertical className="size-5" strokeWidth={2.4} aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 rounded-2xl border-0 p-1.5 shadow-[0_12px_32px_rgba(43,26,18,0.2)]"
        >
          <DropdownMenuItem
            disabled={actions.pending}
            onSelect={() => actions.run('unread', [conversationId])}
            className="h-11 rounded-xl px-3 text-[15px] font-bold"
          >
            Marquer comme non lue
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={actions.pending}
            onSelect={() => actions.run(archived ? 'unarchive' : 'archive', [conversationId])}
            className="h-11 rounded-xl px-3 text-[15px] font-bold"
          >
            {archived ? 'Désarchiver' : 'Archiver'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

/**
 * La carte de la demande, sous le premier message du fil : ce que le client demande, et l'action utile selon
 * l'état. Prestataire : faire le devis, voir le devis envoyé, voir la réservation. Client (20/12/2026) : demande
 * envoyée, devis reçu (à regarder), réservation confirmée.
 */
function RequestCard({
  side,
  request,
  to,
  quoteAmount,
}: {
  side: Side;
  request: ThreadRequest;
  to: string;
  quoteAmount: number | undefined;
}) {
  const budget =
    request.budgetMin !== undefined && request.budgetMax !== undefined
      ? `budget ${formatPrice(request.budgetMin)} à ${formatPrice(request.budgetMax)}`
      : request.budgetMax !== undefined
        ? `budget jusqu’à ${formatPrice(request.budgetMax)}`
        : undefined;
  const details = [
    EVENT_TYPE_LABELS[request.eventType],
    request.guestCount && `${request.guestCount} invités`,
    budget,
  ]
    .filter(Boolean)
    .join(' · ');
  const card =
    side === 'client'
      ? clientCard(request.status, to, quoteAmount)
      : request.status === 'pending'
        ? {
            title: 'Demande de devis reçue',
            action: 'Faire un devis',
            to: `${to}/devis`,
            icon: FileText,
            tone: 'bg-[#fde3dc] text-primary',
          }
        : request.status === 'quoted'
          ? {
              title: quoteAmount ? `Devis envoyé : ${formatPrice(quoteAmount)}` : 'Devis envoyé',
              action: 'Voir la demande',
              to,
              icon: ReceiptText,
              tone: 'bg-warning-muted text-warning',
            }
          : request.status === 'accepted'
            ? {
                title: 'Réservation confirmée',
                action: 'Voir la demande',
                to,
                icon: CalendarCheck,
                tone: 'bg-success-muted text-success',
              }
            : null;
  if (!card) return null;
  return (
    <li className="my-1 self-center max-md:self-stretch" data-request-card>
      <Link
        to={card.to}
        className="flex w-[min(34rem,100%)] items-center gap-3.5 rounded-2xl max-md:w-full max-md:gap-3 max-md:px-3 border-[1.5px] bg-card px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span
          className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl', card.tone)}
        >
          <card.icon className="size-5" aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-black max-md:whitespace-normal">
            {card.title}
          </span>
          <span className="truncate text-[13px] text-muted-foreground max-md:whitespace-normal">
            {details}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-extrabold text-primary">
          {card.action}
          <ArrowRight className="size-4" aria-hidden />
        </span>
      </Link>
    </li>
  );
}

/** La carte de la demande vue par le client : ce qu'il a demandé, puis le devis reçu, puis la réservation. */
function clientCard(status: ThreadRequest['status'], to: string, quoteAmount: number | undefined) {
  switch (status) {
    case 'pending':
      return {
        title: 'Demande de devis envoyée',
        action: 'Voir la demande',
        to,
        icon: FileText,
        tone: 'bg-[#fde3dc] text-primary',
      };
    case 'quoted':
      return {
        title: quoteAmount ? `Devis reçu : ${formatPrice(quoteAmount)}` : 'Devis reçu',
        action: 'Voir le devis',
        to,
        icon: ReceiptText,
        tone: 'bg-warning-muted text-warning',
      };
    case 'accepted':
      return {
        title: 'Réservation confirmée',
        action: 'Voir la demande',
        to,
        icon: CalendarCheck,
        tone: 'bg-success-muted text-success',
      };
    default:
      return null;
  }
}
