import { formatMessageTime, selectionText, type ConversationAction, type Side } from '@afro/common';
import { Link, useLocation, useNavigate } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { SPACE_PATHS } from '@/features/quote-requests/lib/spacePaths';
import { conversationName } from '../lib/conversationFilters';
import { useConversationRows } from '../lib/useConversationRows';
import { useSelectionMode } from '../lib/useConversationSelection';
import { ConversationFilterPills } from './ConversationFilterPills';
import {
  DeleteConversationsDialog,
  MessagesOptionsMenu,
  SelectCircle,
  SelectionActionBar,
  SelectionHeader,
} from './selection/SelectionControls';

/** Ces actions font sortir la conversation de la liste affichée (ou la rendent « non lue ») : on ferme son fil. */
const CLOSES_THREAD: readonly ConversationAction[] = ['unread', 'archive', 'unarchive', 'delete'];

/**
 * La liste des conversations sur ORDINATEUR (C4 / S5), à gauche du fil, la plus récente en haut. En haut :
 * le bouton « ⋮ » (« Choisir des discussions ») et les pastilles de filtre, comme sur téléphone. En mode
 * sélection, la barre d'actions (Lu, Non lu, Archiver, Supprimer) se pose sous la liste.
 */
export function ConversationList({ side, activeId }: { side: Side; activeId?: string }) {
  const { conversations, filters, filter, pick, shown, unread } = useConversationRows(side);
  const navigate = useNavigate();
  const { search } = useLocation();
  const paths = SPACE_PATHS[side];
  const archivedView = filter === 'archivees';
  const selection = useSelectionMode(
    shown.map((row) => row.summary.conversation.id),
    (action, ids) => {
      // « Non lu » sur la conversation ouverte : le fil la remarquerait aussitôt comme lue.
      if (activeId && ids.includes(activeId) && CLOSES_THREAD.includes(action)) {
        void navigate({ pathname: paths.messages, search });
      }
    },
  );

  return (
    <div data-testid="desktop-conversations" className="flex h-full min-h-0 flex-col">
      {selection.active ? (
        <SelectionHeader
          headingLevel="h2"
          compact
          count={selection.selected.length}
          allSelected={selection.allSelected}
          canSelect={shown.length > 0}
          onCancel={selection.stop}
          onToggleAll={selection.toggleAll}
          className="px-2 pt-2"
        />
      ) : (
        <div className="flex items-center gap-2 px-3 pt-2">
          <h2 className="flex-1 font-sans text-base font-extrabold">Conversations</h2>
          <MessagesOptionsMenu onChoose={selection.start} />
        </div>
      )}
      <ConversationFilterPills
        compact
        filters={filters}
        filter={filter}
        unread={unread}
        onPick={pick}
        className="border-b px-3 pt-2 pb-3"
      />

      <div id="messages-list" role="tabpanel" className="min-h-0 flex-1 overflow-y-auto">
        {conversations.isPending && (
          <div className="flex flex-col gap-2 p-2" role="status" aria-label="Chargement">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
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
            {archivedView ? selectionText('emptyArchived') : 'Aucune conversation ici.'}
          </p>
        )}
        {shown.length > 0 && (
          <ul className="flex flex-col" aria-label="Conversations">
            {shown.map(({ summary }) => {
              const { conversation, otherParticipant, lastMessage, unreadCount } = summary;
              const name = conversationName(summary, side);
              const isActive = conversation.id === activeId;
              const checked = selection.selected.includes(conversation.id);
              const content = (
                <>
                  <Avatar className="size-10">
                    {otherParticipant.avatarUrl && (
                      <AvatarImage src={otherParticipant.avatarUrl} alt="" />
                    )}
                    <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={cn(
                          'truncate',
                          unreadCount > 0 ? 'font-semibold' : 'font-medium',
                        )}
                      >
                        {name}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatMessageTime(conversation.lastMessageAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          'truncate text-sm',
                          unreadCount > 0 ? 'text-foreground' : 'text-muted-foreground',
                          lastMessage?.kind === 'system' && 'italic',
                        )}
                      >
                        {lastMessage?.body ?? 'Pas encore de message'}
                      </p>
                      {unreadCount > 0 && (
                        <span className="relative flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-foreground">
                          {unreadCount}
                          <span className="sr-only"> non lu{unreadCount > 1 ? 's' : ''}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </>
              );
              const rowClasses =
                'flex w-full items-center gap-3 border-b px-3 py-3 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset';
              return (
                <li key={conversation.id}>
                  {selection.active ? (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-label={selectionText('checkbox', { values: { name } })}
                      onClick={() => selection.toggle(conversation.id)}
                      className={cn(rowClasses, checked && 'bg-[#fbf0e3]')}
                    >
                      <SelectCircle checked={checked} />
                      {content}
                    </button>
                  ) : (
                    <Link
                      to={{ pathname: `${paths.messages}/${conversation.id}`, search }}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(rowClasses, isActive && 'bg-muted')}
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
          placement="desktop"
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
