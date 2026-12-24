import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { EventProposalInput } from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/*
 * Les opportunités, côté prestataire : les besoins qui le concernent et ses propositions. Une
 * proposition envoyée ou retirée change les deux listes et le détail : tout est rechargé.
 */

function useRefreshOpportunities() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.opportunities.all });
}

export function useOpportunities() {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.opportunities.list(),
    queryFn: () => api.listOpportunities(),
  });
}

export function useOpportunity(needId: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.opportunities.detail(needId),
    queryFn: () => api.getOpportunity(needId),
    enabled: needId !== '',
  });
}

export function useMyProposals() {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.opportunities.mine(),
    queryFn: () => api.listMyProposals(),
  });
}

export function useSendEventProposal(needId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: (input: EventProposalInput) => api.sendEventProposal(needId, input),
    onSuccess: useRefreshOpportunities(),
  });
}

export function useWithdrawEventProposal(needId: string) {
  const api = useApiClient();
  return useMutation({
    mutationFn: () => api.withdrawEventProposal(needId),
    onSuccess: useRefreshOpportunities(),
  });
}
