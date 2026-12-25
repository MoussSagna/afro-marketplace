import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { locateCity } from '../api/geoClient';
import type { EventNeedInput, PlannedEvent } from '../types';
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

type NeedEvent = Pick<PlannedEvent, 'id' | 'city' | 'postalCode'>;

/** Le besoin, avec la position de la ville de l'événement (pour trouver les prestataires assez près). */
async function withEventLocation(event: NeedEvent, input: EventNeedInput): Promise<EventNeedInput> {
  const location = input.location ?? (await locateCity(event.city, event.postalCode));
  return location ? { ...input, location } : input;
}

export function useEventNeeds(eventId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.events.needs(eventId),
    queryFn: () => api.listEventNeeds(eventId),
    enabled: eventId !== '',
  });
}

export function useCreateEventNeed(event: NeedEvent) {
  const api = useApiClient();
  return useMutation({
    mutationFn: async (input: EventNeedInput) =>
      api.createEventNeed(event.id, await withEventLocation(event, input)),
    onSuccess: useRefreshNeeds(event.id),
  });
}

export function useUpdateEventNeed(event: NeedEvent) {
  const api = useApiClient();
  return useMutation({
    mutationFn: async ({ needId, input }: { needId: string; input: EventNeedInput }) =>
      api.updateEventNeed(event.id, needId, await withEventLocation(event, input)),
    onSuccess: useRefreshNeeds(event.id),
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
