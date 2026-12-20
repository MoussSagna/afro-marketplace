import { EVENT_TYPE_LABELS, formatPrice, type useQuoteRequest } from '@afro/common';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarCheck,
  ChevronRight,
  EllipsisVertical,
  FileText,
  Mail,
  ReceiptText,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { requestStatusDisplay } from '@/features/quote-requests/lib/requestStatus';
import { SPACE_PATHS } from '@/features/quote-requests/lib/spacePaths';
import { initialsOf } from '@/lib/initials';
import { faceColor } from '../lib/faces';
import { useConversationActions } from '../lib/useConversationSelection';

type ThreadRequest = NonNullable<ReturnType<typeof useQuoteRequest>['data']>['request'];

/** « 26 déc. » */
const shortDay = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const MENU_ITEM =
  'flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15.5px] font-extrabold outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50';

/**
 * L'en-tête du fil, espace pro sur téléphone (sprint T6, maquette `telephone-messages/`) : retour, initiales en
 * couleur, le client et l'événement (« Baptême · 26 déc. · 80 invités »), puis « ⋮ » qui ouvre un panneau du bas
 * (Voir la demande, Marquer comme non lue, Archiver).
 */
export function ProPhoneThreadHeader({
  name,
  personId,
  avatarUrl,
  request,
  conversationId,
  archived,
}: {
  name: string | undefined;
  personId: string;
  avatarUrl: string | undefined;
  request: ThreadRequest | undefined;
  conversationId: string;
  archived: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { search } = useLocation();
  const paths = SPACE_PATHS.provider;
  // Après « Non lue » ou « Archiver », on revient à la liste (sinon le fil la remarquerait aussitôt comme lue).
  const actions = useConversationActions(() => {
    setMenuOpen(false);
    void navigate({ pathname: paths.messages, search });
  });
  const subtitle = request
    ? [
        EVENT_TYPE_LABELS[request.eventType],
        shortDay.format(new Date(`${request.eventDate}T00:00:00Z`)),
        request.guestCount && `${request.guestCount} invités`,
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <header
      data-testid="pro-phone-thread-header"
      className="flex shrink-0 items-center gap-2.5 border-b bg-background px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5"
    >
      <Link
        to={{ pathname: paths.messages, search }}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        aria-label="Retour aux conversations"
      >
        <ArrowLeft className="size-6" strokeWidth={2.2} aria-hidden />
      </Link>
      <Avatar className="size-10 shrink-0">
        {avatarUrl && <AvatarImage src={avatarUrl} alt="" className="object-cover" />}
        <AvatarFallback className={cn('text-sm font-black text-white', faceColor(personId))}>
          {name ? initialsOf(name) : ''}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="truncate font-sans text-base font-black">
          {name ?? <Skeleton className="h-5 w-32" />}
        </h2>
        {subtitle && (
          <p className="truncate text-[12.5px] font-bold text-muted-foreground">{subtitle}</p>
        )}
      </div>
      <button
        type="button"
        aria-label="Options de la conversation"
        onClick={() => setMenuOpen(true)}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <EllipsisVertical className="size-5" strokeWidth={2.4} aria-hidden />
      </button>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
        <DrawerContent className="h-auto">
          <div className="px-3 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <DrawerTitle className="sr-only">Options de la conversation</DrawerTitle>
            <DrawerDescription className="sr-only">
              Ouvrir la demande, marquer la conversation comme non lue ou l’archiver.
            </DrawerDescription>
            {request && (
              <Link to={`${paths.requests}/${request.id}`} className={MENU_ITEM}>
                <FileText className="size-5" aria-hidden />
                Voir la demande
              </Link>
            )}
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.run('unread', [conversationId])}
              className={MENU_ITEM}
            >
              <Mail className="size-5" aria-hidden />
              Marquer comme non lue
            </button>
            <button
              type="button"
              disabled={actions.pending}
              onClick={() => actions.run(archived ? 'unarchive' : 'archive', [conversationId])}
              className={MENU_ITEM}
            >
              {archived ? (
                <ArchiveRestore className="size-5" aria-hidden />
              ) : (
                <Archive className="size-5" aria-hidden />
              )}
              {archived ? 'Désarchiver' : 'Archiver'}
            </button>
          </div>
        </DrawerContent>
      </Drawer>
    </header>
  );
}

/**
 * Le bandeau d'état sous l'en-tête (téléphone, prestataire) : où en est la demande, et l'action utile.
 * À traiter : « Faire un devis » (bouton) ; sinon « Voir la demande ».
 */
export function ProPhoneStatusStrip({
  request,
  quoteAmount,
}: {
  request: ThreadRequest;
  quoteAmount: number | undefined;
}) {
  const to = `${SPACE_PATHS.provider.requests}/${request.id}`;
  const details = [
    EVENT_TYPE_LABELS[request.eventType],
    request.guestCount && `${request.guestCount} invités`,
  ]
    .filter(Boolean)
    .join(' · ');
  const state: { title: string; sub: string; icon: LucideIcon; tone: string } =
    request.status === 'pending'
      ? {
          title: 'Demande à traiter',
          sub: details,
          icon: FileText,
          tone: 'bg-[#fdeee0] text-[#a24d12]',
        }
      : request.status === 'quoted'
        ? {
            title: quoteAmount ? `Devis envoyé : ${formatPrice(quoteAmount)}` : 'Devis envoyé',
            sub: details,
            icon: ReceiptText,
            tone: 'bg-warning-muted text-warning',
          }
        : request.status === 'accepted'
          ? {
              title: 'Réservation confirmée',
              sub: quoteAmount ? `Devis · ${formatPrice(quoteAmount)}` : details,
              icon: CalendarCheck,
              tone: 'bg-success-muted text-success',
            }
          : {
              title: requestStatusDisplay(request, 'provider').label,
              sub: details,
              icon: FileText,
              tone: 'bg-muted text-muted-foreground',
            };

  return (
    <div
      data-testid="pro-phone-status-strip"
      className="mx-3 mt-2.5 flex shrink-0 items-center gap-2.5 rounded-[14px] border border-[#f1e5d8] bg-card px-2.5 py-2 shadow-card"
    >
      <span
        aria-hidden
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-[10px]',
          state.tone,
        )}
      >
        <state.icon className="size-[17px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-[13px] font-extrabold">{state.title}</span>
        <span className="truncate text-xs font-semibold text-muted-foreground">{state.sub}</span>
      </span>
      {request.status === 'pending' ? (
        <Link
          to={`${to}/devis`}
          className="shrink-0 rounded-[10px] bg-primary px-3 py-2 text-[13px] font-black whitespace-nowrap text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          Faire un devis
        </Link>
      ) : (
        <Link
          to={to}
          className="inline-flex shrink-0 items-center gap-0.5 rounded text-[13px] font-black whitespace-nowrap text-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          Voir la demande
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
