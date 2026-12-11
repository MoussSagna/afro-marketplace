import {
  useConversations,
  useQuoteRequests,
  type QuoteRequestStatus,
  type Side,
} from '@afro/common';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  CONVERSATION_FILTERS,
  conversationFilterFrom,
  filterConversations,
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
export function useConversationRows(side: Side, query = '') {
  const conversations = useConversations(side);
  const requests = useQuoteRequests(side);
  const [params, setParams] = useSearchParams();

  const statusKnown = requests.isSuccess;
  const filters = CONVERSATION_FILTERS.filter(
    (f) => statusKnown || (f.id !== 'devis' && f.id !== 'reservations'),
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
    unread: unreadConversationCount(rows),
  };
}
