import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  EventGuest,
  EventGuestInput,
  ImportEventGuestsInput,
  SetEventGuestsStatusInput,
} from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/*
 * Les invités d'un événement (onglet « Invités »). Après chaque action, la liste en cache est
 * mise à jour TOUT DE SUITE avec la réponse du serveur (l'écran et les compteurs bougent sans
 * attendre), puis rechargée pour rester exacte.
 */

/** Les invités d'un événement. Rien n'est chargé tant que l'id est vide. */
export function useEventGuests(eventId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.events.guests(eventId),
    queryFn: () => api.listEventGuests(eventId),
    enabled: eventId !== '',
  });
}

/** Met à jour la liste en cache, puis la fait recharger. */
function useGuestsCache(eventId: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.events.guests(eventId);
  return (change: (guests: EventGuest[]) => EventGuest[]) => {
    queryClient.setQueryData<EventGuest[]>(key, (guests) => guests && change(guests));
    void queryClient.invalidateQueries({ queryKey: key });
    // « Commencer la liste des invités » se coche toute seule.
    void queryClient.invalidateQueries({ queryKey: queryKeys.events.checklist(eventId) });
  };
}

/** Remplace dans la liste les invités renvoyés par le serveur (même id). */
function replaceGuests(guests: EventGuest[], updated: EventGuest[]) {
  const byId = new Map(updated.map((g) => [g.id, g]));
  return guests.map((g) => byId.get(g.id) ?? g);
}

export function useAddEventGuest(eventId: string) {
  const api = useApiClient();
  const update = useGuestsCache(eventId);
  return useMutation({
    mutationFn: (input: EventGuestInput) => api.addEventGuest(eventId, input),
    onSuccess: (guest) => update((guests) => [...guests, guest]),
  });
}

export function useUpdateEventGuest(eventId: string) {
  const api = useApiClient();
  const update = useGuestsCache(eventId);
  return useMutation({
    mutationFn: ({ guestId, input }: { guestId: string; input: EventGuestInput }) =>
      api.updateEventGuest(eventId, guestId, input),
    onSuccess: (guest) => update((guests) => replaceGuests(guests, [guest])),
  });
}

/** Changer la réponse d'un ou plusieurs invités (pastille, actions groupées). */
export function useSetEventGuestsStatus(eventId: string) {
  const api = useApiClient();
  const update = useGuestsCache(eventId);
  return useMutation({
    mutationFn: (input: SetEventGuestsStatusInput) => api.setEventGuestsStatus(eventId, input),
    onSuccess: (updated) => update((guests) => replaceGuests(guests, updated)),
  });
}

/** Supprimer un ou plusieurs invités. */
export function useDeleteEventGuests(eventId: string) {
  const api = useApiClient();
  const update = useGuestsCache(eventId);
  return useMutation({
    mutationFn: (guestIds: string[]) => api.deleteEventGuests(eventId, guestIds),
    onSuccess: (_result, guestIds) => {
      const removed = new Set(guestIds);
      update((guests) => guests.filter((g) => !removed.has(g.id)));
    },
  });
}

/** Importer des invités (fichier CSV) : les ajoutés et les mis à jour entrent dans la liste. */
export function useImportEventGuests(eventId: string) {
  const api = useApiClient();
  const update = useGuestsCache(eventId);
  return useMutation({
    mutationFn: (input: ImportEventGuestsInput) => api.importEventGuests(eventId, input),
    onSuccess: ({ added, updated }) =>
      update((guests) => [...replaceGuests(guests, updated), ...added]),
  });
}
