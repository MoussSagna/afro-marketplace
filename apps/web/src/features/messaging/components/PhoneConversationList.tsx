import {
  formatMessageTime,
  useConversations,
  useQuoteRequests,
  type QuoteRequestStatus,
  type Side,
} from '@afro/common';
import { EllipsisVertical, Search, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { SPACE_PATHS } from '@/features/quote-requests/lib/spacePaths';
import {
  CONVERSATION_FILTERS,
  conversationFilterFrom,
  conversationName,
  conversationTag,
  filterConversations,
  unreadConversationCount,
  withRequestStatus,
  type ConversationFilter,
  type ConversationTagTone,
} from '../lib/conversationFilters';

const TAG_CLASSES: Record<ConversationTagTone, string> = {
  quote: 'bg-warning-muted text-warning',
  booked: 'bg-success-muted text-success',
  pending: 'bg-muted text-muted-foreground',
};

/** « SD » pour « Saveurs de Dakar », « AD » pour « Aïssatou D. ». */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word) && word.toLowerCase() !== 'de')
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

/**
 * La liste des conversations sur TÉLÉPHONE (moins de 768 px), comme l'app : grand titre « Messages » et
 * loupe, pastilles de filtre (`?filtre=`), puis une ligne par conversation (avatar, nom, étiquette d'état,
 * dernier message, heure, non-lus). Filtre et recherche travaillent sur la liste déjà chargée, sans appel
 * au serveur. Le statut des demandes (Devis, Réservations, étiquettes) vient de la liste des demandes,
 * la même que « Mes demandes » ; tant qu'elle n'est pas là, seules « Toutes » et « Non lus » s'affichent.
 */
export function PhoneConversationList({ side }: { side: Side }) {
  const conversations = useConversations(side);
  const requests = useQuoteRequests(side);
  const [params, setParams] = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const paths = SPACE_PATHS[side];
  // « Réduire les animations » : le champ apparaît d'un coup, sans glisser.
  const reduceMotion = useReducedMotion() ?? false;
  const ease = [0.22, 1, 0.36, 1] as const;

  const statusKnown = requests.isSuccess;
  const filters = CONVERSATION_FILTERS.filter(
    (f) => statusKnown || f.id === 'toutes' || f.id === 'non-lus',
  );
  const requested = conversationFilterFrom(params.get('filtre'));
  const filter = filters.some((f) => f.id === requested) ? requested : 'toutes';

  const { statusById, coverById } = useMemo(() => {
    const status = new Map<string, QuoteRequestStatus>();
    const cover = new Map<string, string>();
    for (const { request, provider } of requests.data ?? []) {
      status.set(request.id, request.status);
      if (provider.coverUrl) cover.set(request.id, provider.coverUrl);
    }
    return { statusById: status, coverById: cover };
  }, [requests.data]);
  const rows = useMemo(
    () => withRequestStatus(conversations.data ?? [], statusById),
    [conversations.data, statusById],
  );
  const shown = filterConversations(rows, filter, query, side);
  const unread = unreadConversationCount(rows);

  function pick(id: ConversationFilter) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id === 'toutes') next.delete('filtre');
        else next.set('filtre', id);
        return next;
      },
      { replace: true },
    );
  }

  function toggleSearch() {
    if (searchOpen) {
      setQuery('');
      setSearchOpen(false);
    } else {
      setSearchOpen(true);
      // Le champ apparaît au prochain rendu : on lui donne le focus juste après.
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }

  return (
    <div data-testid="phone-messages" className="-mx-4 flex flex-col pb-28">
      <div className="flex items-center gap-2 px-4 pt-1 pb-2.5">
        <h1 className="flex-1 font-sans text-[26px] font-extrabold">Messages</h1>
        <button
          type="button"
          onClick={toggleSearch}
          aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher une conversation'}
          aria-expanded={searchOpen}
          aria-controls="messages-search"
          className="flex size-11 items-center justify-center rounded-full bg-muted text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {/* La loupe tourne et devient une croix (et inversement). */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={searchOpen ? 'fermer' : 'loupe'}
              className="flex"
              initial={reduceMotion ? false : { rotate: -90, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={reduceMotion ? undefined : { rotate: 90, scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.18, ease }}
            >
              {searchOpen ? (
                <X className="size-5" strokeWidth={2.4} aria-hidden />
              ) : (
                <Search className="size-5" strokeWidth={2.4} aria-hidden />
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        {/*
          Le menu « Options » (« Choisir des discussions », puis « Marquer comme lu / non lu ») viendra dans
          une prochaine PR (question n° 80). En attendant, le bouton est là mais ne fait rien : `aria-disabled`
          le dit aux lecteurs d'écran, sans le retirer du parcours au clavier.
        */}
        <button
          type="button"
          aria-label="Options (bientôt disponible)"
          aria-disabled="true"
          title="Bientôt disponible"
          className="flex size-11 items-center justify-center rounded-full bg-muted text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring aria-disabled:cursor-default"
        >
          <EllipsisVertical className="size-5" strokeWidth={2.4} aria-hidden />
        </button>
      </div>

      {/*
        Le champ se déplie sous le titre : la hauteur s'ouvre, et le champ glisse depuis la loupe
        (à droite) en s'élargissant. À la fermeture, le mouvement inverse.
      */}
      <AnimatePresence initial={false}>
        {searchOpen && (
          <motion.div
            key="recherche"
            className="overflow-hidden"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease }}
          >
            <motion.div
              // pt-1 : le contour de focus (3 px) dépasse du champ ; sans cette marge, la boîte qui
              // se déplie (overflow-hidden, pour animer la hauteur) le couperait en haut.
              className="origin-right px-4 pt-1 pb-2"
              initial={reduceMotion ? false : { scaleX: 0.25, x: 24 }}
              animate={{ scaleX: 1, x: 0 }}
              exit={reduceMotion ? undefined : { scaleX: 0.25, x: 24 }}
              transition={{ duration: 0.28, ease }}
            >
              <input
                ref={searchRef}
                id="messages-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Rechercher un prestataire"
                placeholder="Rechercher un prestataire"
                className="h-11 w-full rounded-full border border-border bg-card px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        role="tablist"
        aria-label="Filtrer les conversations"
        className="flex gap-2 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none]"
      >
        {filters.map(({ id, label }) => {
          const selected = id === filter;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="messages-list"
              onClick={() => pick(id)}
              className={cn(
                'inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                selected
                  ? 'bg-[#4a2412] text-background'
                  : 'bg-muted text-foreground hover:bg-secondary',
              )}
            >
              {label}
              {id === 'non-lus' && unread > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] text-accent-foreground">
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div id="messages-list" role="tabpanel" aria-label="Conversations filtrées">
        {conversations.isPending && (
          <div className="flex flex-col gap-2 px-4" role="status" aria-label="Chargement">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-18 rounded-xl" />
            ))}
          </div>
        )}
        {conversations.isError && (
          <p role="alert" className="px-4 text-sm text-destructive">
            Impossible de charger les conversations.
          </p>
        )}
        {conversations.isSuccess && shown.length === 0 && (
          <p className="px-4 py-10 text-center text-muted-foreground">
            {query.trim() ? 'Aucun prestataire ne correspond.' : 'Aucune conversation ici.'}
          </p>
        )}
        {shown.length > 0 && (
          <ul aria-label="Conversations" className="flex flex-col">
            {shown.map(({ summary, status }) => {
              const { conversation, otherParticipant, lastMessage, unreadCount } = summary;
              const name = conversationName(summary, side);
              const tag = conversationTag(status, side);
              const photo =
                (side === 'client' && coverById.get(conversation.quoteRequestId)) ||
                otherParticipant.avatarUrl;
              const isUnread = unreadCount > 0;
              return (
                <li key={conversation.id} className="border-b border-border/70">
                  <Link
                    to={`${paths.messages}/${conversation.id}`}
                    className="flex min-h-18 items-center gap-3 px-4 py-3 text-foreground transition-colors outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <Avatar className="size-13 shrink-0">
                      {photo && <AvatarImage src={photo} alt="" className="object-cover" />}
                      <AvatarFallback className="bg-secondary text-lg font-extrabold text-primary">
                        {initialsOf(name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={cn(
                            'truncate text-base',
                            isUnread ? 'font-extrabold' : 'font-bold',
                          )}
                        >
                          {name}
                        </span>
                        {tag && (
                          <span
                            className={cn(
                              'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold whitespace-nowrap',
                              TAG_CLASSES[tag.tone],
                            )}
                          >
                            {tag.label}
                          </span>
                        )}
                      </span>
                      <span
                        className={cn(
                          'truncate text-sm',
                          isUnread ? 'font-bold text-foreground' : 'text-muted-foreground',
                          lastMessage?.kind === 'system' && 'italic',
                        )}
                      >
                        {lastMessage?.body ?? 'Pas encore de message'}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1.5 self-start pt-1">
                      <span className="text-xs text-muted-foreground">
                        {formatMessageTime(conversation.lastMessageAt)}
                      </span>
                      {isUnread && (
                        <span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-cta px-1.5 text-xs font-extrabold text-cta-foreground">
                          {unreadCount}
                          <span className="sr-only"> non lu{unreadCount > 1 ? 's' : ''}</span>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
