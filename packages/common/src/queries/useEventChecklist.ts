import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { taskDoneChoice } from '../rules/eventChecklist';
import type {
  EventChecklist,
  EventTaskInput,
  MoveEventTasksInput,
  StartEventChecklistInput,
} from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/*
 * La checklist d'un événement (onglet « Checklist »). Le serveur renvoie la checklist à jour après chaque
 * action : on la met directement en cache.
 */

/** Les tâches et les faits d'un événement. Rien n'est chargé tant que l'id est vide. */
export function useEventChecklist(eventId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.events.checklist(eventId),
    queryFn: () => api.getEventChecklist(eventId),
    enabled: eventId !== '',
  });
}

function useChecklistMutation<T>(
  eventId: string,
  mutationFn: (input: T) => Promise<EventChecklist>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (checklist) =>
      queryClient.setQueryData(queryKeys.events.checklist(eventId), checklist),
  });
}

export function useStartEventChecklist(eventId: string) {
  const api = useApiClient();
  return useChecklistMutation(eventId, (input: StartEventChecklistInput) =>
    api.startEventChecklist(eventId, input),
  );
}

export function useAddEventTask(eventId: string) {
  const api = useApiClient();
  return useChecklistMutation(eventId, (input: EventTaskInput) => api.addEventTask(eventId, input));
}

export function useUpdateEventTask(eventId: string) {
  const api = useApiClient();
  return useChecklistMutation(
    eventId,
    ({ taskId, input }: { taskId: string; input: EventTaskInput }) =>
      api.updateEventTask(eventId, taskId, input),
  );
}

export function useMoveEventTasks(eventId: string) {
  const api = useApiClient();
  return useChecklistMutation(eventId, (input: MoveEventTasksInput) =>
    api.moveEventTasks(eventId, input),
  );
}

export function useDeleteEventTask(eventId: string) {
  const api = useApiClient();
  return useChecklistMutation(eventId, (taskId: string) => api.deleteEventTask(eventId, taskId));
}

/**
 * Cocher ou décocher : la case change TOUT DE SUITE à l'écran, et revient en arrière si le serveur refuse.
 * Plusieurs cases cochées à la suite : on ne garde que la réponse de la dernière, les autres sont déjà dépassées.
 */
export function useToggleEventTask(eventId: string) {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const key = queryKeys.events.checklist(eventId);
  const mutationKey = [...key, 'done'];
  const isLast = () => queryClient.isMutating({ mutationKey }) === 1;

  /** Ce que le client veut, traduit en choix à enregistrer (`null` : les faits décident). */
  const choice = (taskId: string, done: boolean) => {
    const checklist = queryClient.getQueryData<EventChecklist>(key);
    const task = checklist?.tasks.find((t) => t.id === taskId);
    return checklist && task ? taskDoneChoice(task, checklist.facts, done) : done;
  };

  return useMutation({
    mutationKey,
    mutationFn: ({ taskId, done }: { taskId: string; done: boolean }) =>
      api.setEventTaskDone(eventId, taskId, { done: choice(taskId, done) }),
    onMutate: async ({ taskId, done }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const next = choice(taskId, done) ?? undefined;
      queryClient.setQueryData<EventChecklist>(
        key,
        (checklist) =>
          checklist && {
            ...checklist,
            tasks: checklist.tasks.map((t) => (t.id === taskId ? { ...t, done: next } : t)),
          },
      );
    },
    onSuccess: (checklist) => {
      if (isLast()) queryClient.setQueryData(key, checklist);
    },
    // Refus : on relit la vraie liste (une copie d'avant effacerait une autre case cochée entre-temps).
    onError: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
