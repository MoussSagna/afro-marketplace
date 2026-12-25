import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AddEventExpenseInput,
  AddEventPaymentInput,
  EventFinances,
  SaveEventBudgetPostsInput,
  UpdateEventExpenseInput,
} from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/*
 * Le budget détaillé d'un événement (onglet « Budget »). Le serveur renvoie le budget à jour après chaque
 * action : on le met directement en cache. Le détail et la liste des événements portent aussi l'engagé
 * (dépenses comprises), ils sont donc rechargés.
 */

/** Postes, dépenses et réservations d'un événement. Rien n'est chargé tant que l'id est vide. */
export function useEventFinances(eventId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.events.finances(eventId),
    queryFn: () => api.getEventFinances(eventId),
    enabled: eventId !== '',
  });
}

function useFinancesMutation<T>(eventId: string, mutationFn: (input: T) => Promise<EventFinances>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (finances) => {
      queryClient.setQueryData(queryKeys.events.finances(eventId), finances);
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.detail(eventId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events.list() });
    },
  });
}

/** « Répartir mon budget » : enregistre la liste complète des postes. */
export function useSaveEventBudgetPosts(eventId: string) {
  const api = useApiClient();
  return useFinancesMutation(eventId, (input: SaveEventBudgetPostsInput) =>
    api.saveEventBudgetPosts(eventId, input),
  );
}

export function useAddEventExpense(eventId: string) {
  const api = useApiClient();
  return useFinancesMutation(eventId, (input: AddEventExpenseInput) =>
    api.addEventExpense(eventId, input),
  );
}

export function useUpdateEventExpense(eventId: string) {
  const api = useApiClient();
  return useFinancesMutation(
    eventId,
    ({ expenseId, input }: { expenseId: string; input: UpdateEventExpenseInput }) =>
      api.updateEventExpense(eventId, expenseId, input),
  );
}

export function useDeleteEventExpense(eventId: string) {
  const api = useApiClient();
  return useFinancesMutation(eventId, (expenseId: string) =>
    api.deleteEventExpense(eventId, expenseId),
  );
}

/** Noter un paiement (acompte, solde…) sur une dépense ou une réservation. */
export function useAddEventPayment(eventId: string) {
  const api = useApiClient();
  return useFinancesMutation(eventId, (input: AddEventPaymentInput) =>
    api.addEventPayment(eventId, input),
  );
}

export function useDeleteEventPayment(eventId: string) {
  const api = useApiClient();
  return useFinancesMutation(eventId, (paymentId: string) =>
    api.deleteEventPayment(eventId, paymentId),
  );
}
