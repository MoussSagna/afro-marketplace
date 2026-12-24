import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EventNeedInput } from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/*
 * Les besoins publiés d'un événement et leurs propositions, côté client. Les propositions sont
 * rangées sous les besoins (`queryKeys.events.needs`) : recharger les besoins recharge aussi les
 * propositions, donc la liste et les compteurs restent d'accord.
 */

function useRefreshNeeds(eventId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.events.needs(eventId) });
}

export function useEventNeeds(eventId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.events.needs(eventId),
    queryFn: () => api.listEventNeeds(eventId),
    enabled: eventId !== '',
  });
}

export function useCreateEventNeed(eventId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: (input: EventNeedInput) => api.createEventNeed(eventId, input),
    onSuccess: useRefreshNeeds(eventId),
  });
}

export function useUpdateEventNeed(eventId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: ({ needId, input }: { needId: string; input: EventNeedInput }) =>
      api.updateEventNeed(eventId, needId, input),
    onSuccess: useRefreshNeeds(eventId),
  });
}

export function useCloseEventNeed(eventId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: (needId: string) => api.closeEventNeed(eventId, needId),
    onSuccess: useRefreshNeeds(eventId),
  });
}

export function useNeedProposals(eventId: string, needId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.events.proposals(eventId, needId),
    queryFn: () => api.listNeedProposals(eventId, needId),
    enabled: eventId !== '' && needId !== '',
  });
}

export function useDeclineEventProposal(eventId: string, needId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: (proposalId: string) => api.declineEventProposal(eventId, needId, proposalId),
    onSuccess: useRefreshNeeds(eventId),
  });
}
