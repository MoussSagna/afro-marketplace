import { EVENT_TYPE_LABELS, formatMessageTime, selectionText, type Side } from '@afro/common';
import {
  CalendarCheck,
  ChevronDown,
  Ellipsis,
  FileText,
  ReceiptText,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useHideMobileTabBar } from '@/stores/mobileTabBar';
import { SPACE_PATHS } from '@/features/quote-requests/lib/spacePaths';
import {
  conversationName,
  conversationTag,
  type ConversationFilter,
  type ConversationTagTone,
} from '../lib/conversationFilters';
import { initialsOf } from '@/lib/initials';
import { faceColor } from '../lib/faces';
import { useConversationRows } from '../lib/useConversationRows';
import { useSelectionMode } from '../lib/useConversationSelection';
import {
  DeleteConversationsDialog,
  MessagesOptionsMenu,
  SelectCircle,
  SelectionActionBar,
  SelectionHeader,
} from './selection/SelectionControls';

/**
 * Les pastilles toujours visibles ; les autres filtres sont dans « ⋯ ». Prestataire : Toutes, Non lus, Demandes
 * (à traiter). Client : Toutes, Non lus, Devis (reçus, à regarder).
 */
const PINNED: Record<Side, readonly ConversationFilter[]> = {
  provider: ['toutes', 'non-lus', 'demandes'],
  client: ['toutes', 'non-lus', 'devis'],
};

const TAGS: Record<ConversationTagTone, { classes: string; icon: LucideIcon }> = {
  pending: { classes: 'bg-[#fdeee0] text-[#a24d12]', icon: FileText },
  quote: { classes: 'bg-warning-muted text-warning', icon: ReceiptText },
  booked: { classes: 'bg-success-muted text-success', icon: CalendarCheck },
};

const PILL =
  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-extrabold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring';
const pillTone = (selected: boolean) =>
  selected ? 'bg-sidebar text-white' : 'bg-muted text-foreground hover:bg-secondary';

/** Où mettre la pastille de compte : « Non lus · 3 », « Demandes · 2 ». */
function PillCount({ value }: { value: number }) {
  if (value <= 0) return null;
  return <span aria-hidden>· {value}</span>;
}

/**
 * La liste des conversations sur ordinateur, dans une carte à gauche du fil (refonte de l'espace pro, sprint 7,
 * 16/12/2026, maquette `maquette-espace-pro/messages/` ; la même pour le client depuis le 20/12/2026). En haut, la recherche (par nom) et « ⋮ »
 * (« Choisir des discussions ») ; puis les pastilles Toutes, Non lus, Demandes (à traiter) et « ⋯ » pour les
 * autres filtres. Une ligne : initiales ou photo, nom, heure, dernier message, non-lus (pastille orange) et
 * l'état de la demande avec le type d'événement (« À traiter · Anniversaire », « Devis reçu · Mariage »).
 * Client : pastille « Devis » à la place de « Demandes », photo du prestataire quand il en a une.
 * Prestataire, aussi sur téléphone (`phone`, sprint T6, maquette `telephone-messages/`) : pleine page, sans carte.
 * (Le client garde sur téléphone sa liste façon app, `PhoneConversationList`.)
 */
export function ConversationList({
  side,
  activeId,
  phone = false,
}: {
  side: Side;
  activeId?: string;
  /** Téléphone (sprint T6, 17/12/2026) : pleine page, en-tête collé en haut, la page défile. */
  phone?: boolean;
}) {
  const [query, setQuery] = useState('');
  const {
    conversations,
    filters,
    filter,
    pick,
    shown,
    eventTypeById,
    coverById,
    unread,
    pendingRequests,
  } = useConversationRows(side, query, { withRequestsFilter: side === 'provider' });
  const navigate = useNavigate();
  const { search } = useLocation();
  const paths = SPACE_PATHS[side];
  const archivedView = filter === 'archivees';
  const selection = useSelectionMode(
    shown.map((row) => row.summary.conversation.id),
    (action, ids) => {
      // La conversation ouverte sort de la liste (ou redevient « non lue ») : on ferme son fil.
      if (activeId && ids.includes(activeId) && action !== 'read') {
        void navigate({ pathname: paths.messages, search });
      }
    },
  );
  // Téléphone : en mode sélection, la barre d'actions remplace la barre d'onglets.
  useHideMobileTabBar(phone && selection.active);
  const pinned = filters.filter((f) => PINNED[side].includes(f.id));
  const more = filters.filter((f) => !PINNED[side].includes(f.id));
  const moreSelected = more.find((f) => f.id === filter);
  const count = (id: ConversationFilter) =>
    id === 'non-lus' ? unread : id === 'demandes' ? pendingRequests : 0;

  return (
    <div
      data-testid={phone ? 'pro-phone-messages' : 'desktop-conversations'}
      className={phone ? '-mx-4 -mt-6 flex flex-col pb-28' : 'flex h-full min-h-0 flex-col'}
    >
      <div className={phone ? 'sticky top-0 z-20 bg-background pt-2' : 'contents'}>
        {selection.active ? (
          <SelectionHeader
            headingLevel="h2"
            compact
            count={selection.selected.length}
            allSelected={selection.allSelected}
            canSelect={shown.length > 0}
            onCancel={selection.stop}
            onToggleAll={selection.toggleAll}
            className="px-4 pt-4"
          />
        ) : (
          <div className="flex items-center gap-2.5 px-4 pt-4">
            <h2 className="sr-only">Conversations</h2>
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-muted px-4 text-muted-foreground focus-within:ring-[3px] focus-within:ring-ring">
              <Search className="size-[18px] shrink-0" strokeWidth={2.4} aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher une conversation…"
                aria-label="Rechercher une conversation"
                className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <MessagesOptionsMenu onChoose={selection.start} />
          </div>
        )}

        <div className="flex items-center gap-1.5 border-b px-4 pt-3.5 pb-3">
          <div
            role="tablist"
            aria-label="Filtrer les conversations"
            className="flex min-w-0 gap-1.5 overflow-x-auto [scrollbar-width:none]"
          >
            {pinned.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={id === filter}
                aria-controls="messages-list"
                onClick={() => pick(id)}
                className={cn(PILL, pillTone(id === filter))}
              >
                {label}
                <PillCount value={count(id)} />
                {count(id) > 0 && <span className="sr-only">{` (${count(id)})`}</span>}
              </button>
            ))}
          </div>
          {more.length > 0 && (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger
                aria-label={moreSelected ? `Filtre : ${moreSelected.label}` : 'Autres filtres'}
                className={cn(
                  PILL,
                  pillTone(Boolean(moreSelected)),
                  !moreSelected && 'w-9 justify-center px-0',
                )}
              >
                {moreSelected ? (
                  <>
                    {moreSelected.label}
                    <ChevronDown className="size-4" aria-hidden />
                  </>
                ) : (
                  <Ellipsis className="size-4.5" strokeWidth={2.6} aria-hidden />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52 rounded-2xl border-0 p-1.5 shadow-[0_12px_32px_rgba(43,26,18,0.2)]"
              >
                {more.map(({ id, label }) => (
                  <DropdownMenuItem
                    key={id}
                    onSelect={() => pick(id)}
                    className={cn(
                      'h-11 rounded-xl px-3 text-[15px] font-bold',
                      id === filter && 'bg-muted',
                    )}
                  >
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div
        id="messages-list"
        role="tabpanel"
        className={phone ? 'px-2 pt-1' : 'min-h-0 flex-1 overflow-y-auto p-2'}
      >
        {conversations.isPending && (
          <div className="flex flex-col gap-2 p-2" role="status" aria-label="Chargement">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        )}
        {conversations.isError && (
          <p role="alert" className="p-4 text-sm text-destructive">
            Impossible de charger les conversations.
          </p>
        )}
        {conversations.isSuccess && shown.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {archivedView
              ? selectionText('emptyArchived')
              : query
                ? 'Aucune conversation à ce nom.'
                : 'Aucune conversation ici.'}
          </p>
        )}
        {shown.length > 0 && (
          <ul className="flex flex-col gap-0.5" aria-label="Conversations">
            {shown.map(({ summary, status }) => {
              const { conversation, otherParticipant, lastMessage, unreadCount } = summary;
              const name = conversationName(summary, side);
              const isActive = conversation.id === activeId;
              const checked = selection.selected.includes(conversation.id);
              const tag = conversationTag(status, side);
              const eventType = eventTypeById.get(conversation.quoteRequestId);
              const Tag = tag && TAGS[tag.tone];
              // Client : la photo du prestataire (celle de sa fiche) ; prestataire : l'avatar du client.
              const photo =
                side === 'client'
                  ? coverById.get(conversation.quoteRequestId)
                  : otherParticipant.avatarUrl;
              const content = (
                <>
                  <Avatar className="size-12 shrink-0">
                    {photo && <AvatarImage src={photo} alt="" className="object-cover" />}
                    <AvatarFallback
                      className={cn(
                        'text-[15px] font-black text-white',
                        faceColor(otherParticipant.id),
                      )}
                    >
                      {initialsOf(name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[15px] font-black">{name}</span>
                      <span className="shrink-0 text-[13px] font-bold text-muted-foreground">
                        {formatMessageTime(conversation.lastMessageAt)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          'truncate text-sm',
                          unreadCount > 0 ? 'font-bold text-foreground' : 'text-muted-foreground',
                          lastMessage?.kind === 'system' && 'italic',
                        )}
                      >
                        {lastMessage?.body ?? 'Pas encore de message'}
                      </p>
                      {unreadCount > 0 && (
                        <span className="flex h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-full bg-cta px-1.5 text-xs font-black text-white">
                          {unreadCount}
                          <span className="sr-only"> non lu{unreadCount > 1 ? 's' : ''}</span>
                        </span>
                      )}
                    </div>
                    {tag && Tag && (
                      <span
                        className={cn(
                          'mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold',
                          Tag.classes,
                          isActive && tag.tone === 'pending' && 'bg-card',
                        )}
                      >
                        <Tag.icon className="size-3.5 shrink-0" aria-hidden />
                        <span className="truncate">
                          {tag.label}
                          {eventType && ` · ${EVENT_TYPE_LABELS[eventType]}`}
                        </span>
                      </span>
                    )}
                  </div>
                </>
              );
              const rowClasses =
                'flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset';
              return (
                <li key={conversation.id}>
                  {selection.active ? (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-label={selectionText('checkbox', { values: { name } })}
                      onClick={() => selection.toggle(conversation.id)}
                      className={cn(rowClasses, 'items-center', checked && 'bg-[#fbf0e3]')}
                    >
                      <SelectCircle checked={checked} />
                      {content}
                    </button>
                  ) : (
                    <Link
                      to={{ pathname: `${paths.messages}/${conversation.id}`, search }}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        rowClasses,
                        (isActive || (phone && unreadCount > 0)) &&
                          'bg-[#fdf0e1] hover:bg-[#fdf0e1]',
                      )}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selection.active && (
        <SelectionActionBar
          placement={phone ? 'phone' : 'desktop'}
          archivedView={archivedView}
          disabled={selection.selected.length === 0 || selection.pending}
          onAction={selection.onAction}
        />
      )}
      <DeleteConversationsDialog
        count={selection.selected.length}
        open={selection.confirming}
        onOpenChange={selection.setConfirming}
        onConfirm={selection.confirmDelete}
        pending={selection.pending}
      />
    </div>
  );
}
