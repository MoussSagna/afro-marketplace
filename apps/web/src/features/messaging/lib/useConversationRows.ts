import {
  useConversations,
  useQuoteRequests,
  type EventType,
  type QuoteRequestStatus,
  type Side,
} from '@afro/common';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  CONVERSATION_FILTERS,
  conversationFilterFrom,
  filterConversations,
  pendingRequestConversationCount,
  REQUESTS_FILTER,
  unreadConversationCount,
  withRequestStatus,
  type ConversationFilter,
} from './conversationFilters';

/**
 * La liste des conversations prête à afficher, pour le téléphone comme pour l'ordinateur : les pastilles
 * de filtre (`?filtre=`), les lignes gardées par le filtre et la recherche, le nombre de non-lus.
 * Le statut des demandes (Devis, Réservations, étiquettes) vient de la liste des demandes, la même que
 * « Mes demandes » ; tant qu'elle n'est pas là, « Devis » et « Réservations » ne s'affichent pas.
 */
export function useConversationRows(
  side: Side,
  query = '',
  /** Ajoute le filtre « Demandes » (à traiter) après « Non lus » : messagerie pro sur ordinateur. */
  { withRequestsFilter = false }: { withRequestsFilter?: boolean } = {},
) {
  const conversations = useConversations(side);
  const requests = useQuoteRequests(side);
  const [params, setParams] = useSearchParams();

  const statusKnown = requests.isSuccess;
  const filters = (
    withRequestsFilter
      ? [
          CONVERSATION_FILTERS[0]!,
          CONVERSATION_FILTERS[1]!,
          REQUESTS_FILTER,
          ...CONVERSATION_FILTERS.slice(2),
        ]
      : CONVERSATION_FILTERS
  ).filter(
    (f) => statusKnown || (f.id !== 'devis' && f.id !== 'reservations' && f.id !== 'demandes'),
  );
  const requested = conversationFilterFrom(params.get('filtre'));
  const filter = filters.some((f) => f.id === requested) ? requested : 'toutes';

  const { statusById, coverById, eventTypeById } = useMemo(() => {
    const status = new Map<string, QuoteRequestStatus>();
    const cover = new Map<string, string>();
    const eventType = new Map<string, EventType>();
    for (const { request, provider } of requests.data ?? []) {
      status.set(request.id, request.status);
      eventType.set(request.id, request.eventType);
      if (provider.coverUrl) cover.set(request.id, provider.coverUrl);
    }
    return { statusById: status, coverById: cover, eventTypeById: eventType };
  }, [requests.data]);
  const rows = useMemo(
    () => withRequestStatus(conversations.data ?? [], statusById),
    [conversations.data, statusById],
  );
  const shown = useMemo(
    () => filterConversations(rows, filter, query, side),
    [rows, filter, query, side],
  );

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

  return {
    conversations,
    filters,
    filter,
    pick,
    shown,
    coverById,
    eventTypeById,
    unread: unreadConversationCount(rows),
    pendingRequests: pendingRequestConversationCount(rows),
  };
}
