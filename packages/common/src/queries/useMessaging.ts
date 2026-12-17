import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import type { Side } from '../api';
import type { ConversationAction, CreateReportInput, Message, SendMessageInput } from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/**
 * Fréquence de rafraîchissement de la messagerie quand le serveur ne sait pas prévenir
 * (faux serveur) : on redemande toutes les 7 secondes (« polling »).
 * Avec Supabase, les messages arrivent en direct (Realtime) : plus besoin de redemander.
 */
export const MESSAGING_REFRESH_MS = 7_000;

/**
 * Temps réel : tant que l'écran est affiché, chaque message ajouté ou lu dans mes
 * conversations fait recharger la messagerie. Renvoie la fréquence de rafraîchissement à
 * donner à React Query : aucune en temps réel, 7 secondes sinon (faux serveur).
 */
export function useMessagingLive(): () => number | false {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const live = useRef(false);
  useEffect(() => {
    const unsubscribe = api.subscribeToMessaging(() => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
    });
    live.current = unsubscribe !== null;
    return () => {
      live.current = false;
      unsubscribe?.();
    };
  }, [api, queryClient]);
  return () => (live.current ? false : MESSAGING_REFRESH_MS);
}

/** Les conversations d'un côté (C4 / S5), tenues à jour. */
export function useConversations(side: Side) {
  const api = useApiClient();
  const refetchInterval = useMessagingLive();
  return useQuery({
    queryKey: queryKeys.conversations.list(side),
    queryFn: () => api.listConversations(side),
    refetchInterval,
  });
}

/** Le nombre total de messages non lus d'un côté (pastille du menu). */
export function useUnreadCount(side: Side) {
  const { data } = useConversations(side);
  return data?.reduce((total, c) => total + c.unreadCount, 0) ?? 0;
}

/** Les messages d'une conversation, tenus à jour. */
export function useMessages(conversationId: string) {
  const api = useApiClient();
  const refetchInterval = useMessagingLive();
  return useQuery({
    queryKey: queryKeys.conversations.messages(conversationId),
    queryFn: () => api.listMessages(conversationId),
    refetchInterval,
  });
}

/** Envoyer un message. Le message renvoyé (éventuellement masqué) est ajouté tout de suite au fil. */
export function useSendMessage(conversationId: string) {
  const api = useApiClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SendMessageInput) => api.sendMessage(conversationId, input),
    onSuccess: (message) => {
      queryClient.setQueryData<Message[]>(
        queryKeys.conversations.messages(conversationId),
        (messages) => [...(messages ?? []), message],
      );
      // On ne renvoie PAS ces promesses : l'envoi est fini dès que le serveur a répondu,
      // sans attendre le rechargement des listes (sinon la zone d'écriture reste pleine).
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.quoteRequests.all });
    },
  });
}

/** Marquer une conversation comme lue (à l'ouverture du fil). */
export function useMarkConversationRead() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) => api.markConversationRead(conversationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all }),
  });
}

/**
 * Mode sélection : une action (lu, non lu, archiver, désarchiver, supprimer) sur plusieurs
 * conversations. Seulement pour moi. La liste et les fils sont rechargés ensuite.
 */
export function useUpdateConversations() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: ConversationAction }) =>
      api.updateConversations(ids, action),
    // On ne renvoie PAS la promesse : l'action est finie dès que le serveur a répondu (toast, sortie du
    // mode sélection), sans attendre le rechargement de la liste, qui suit tout seul.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
    },
  });
}

/** Signaler un contenu (message, profil, avis…). */
export function useCreateReport() {
  const api = useApiClient();
  return useMutation({ mutationFn: (input: CreateReportInput) => api.createReport(input) });
}

/**
 * A3 bis : les avertissements de l'équipe pas encore lus. `enabled` : seulement une fois connecté
 * (sans session, le serveur répondrait 401).
 */
export function useMyWarnings(enabled: boolean) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.auth.warnings,
    queryFn: () => api.listMyWarnings(),
    enabled,
  });
}

/** « J'ai compris » : l'avertissement disparaît. */
export function useAcknowledgeWarning() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (warningId: string) => api.acknowledgeWarning(warningId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.auth.warnings }),
  });
}
