import {
  allVisibleSelected,
  keepVisibleSelection,
  selectionText,
  selectionToastKey,
  toggleAllVisible,
  toggleSelected,
  useUpdateConversations,
  type ConversationAction,
} from '@afro/common';
import { useCallback, useEffect, useState } from 'react';
import { useToastStore } from '@/stores/toasts';

/**
 * Le mode sélection de la liste (« ⋮ » → « Choisir des discussions »). La logique (cocher, « Toutes » /
 * « Aucune », ne garder que les conversations affichées) vient de `@afro/common`, la même que l'app.
 *
 * `visibleIds` : les conversations à l'écran (filtre et recherche compris). Une conversation qui sort de
 * l'écran est décochée : la sélection ne porte que sur ce qu'on voit.
 * `escapeEnabled` : Échap quitte le mode sélection, sauf pendant une confirmation (Échap la ferme, elle).
 */
export function useConversationSelection(visibleIds: readonly string[], escapeEnabled = true) {
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState<readonly string[]>([]);

  // Le filtre ou la recherche a changé : on décoche ce qui n'est plus à l'écran (pendant le rendu, comme
  // le conseille React, plutôt que dans un effet).
  const visibleKey = visibleIds.join(' ');
  const [seenKey, setSeenKey] = useState(visibleKey);
  if (seenKey !== visibleKey) {
    setSeenKey(visibleKey);
    setSelected((current) => keepVisibleSelection(current, visibleIds));
  }

  const stop = useCallback(() => {
    setActive(false);
    setSelected([]);
  }, []);

  useEffect(() => {
    if (!active || !escapeEnabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) stop();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active, escapeEnabled, stop]);

  return {
    active,
    selected,
    allSelected: allVisibleSelected(selected, visibleIds),
    start: () => {
      setSelected([]);
      setActive(true);
    },
    stop,
    toggle: (id: string) => setSelected((current) => toggleSelected(current, id)),
    toggleAll: () => setSelected((current) => toggleAllVisible(current, visibleIds)),
  };
}

/**
 * Lancer une action (Lu, Non lu, Archiver, Désarchiver, Supprimer) sur les conversations cochées : un seul
 * appel au serveur, puis un toast court (« 2 discussions archivées »). La liste se recharge toute seule
 * (le hook invalide le cache de React Query). En cas d'erreur : un toast, et la sélection reste.
 */
export function useConversationActions(
  onDone: (action: ConversationAction, ids: readonly string[]) => void,
) {
  const mutation = useUpdateConversations();
  const showToast = useToastStore((state) => state.show);

  function run(action: ConversationAction, ids: readonly string[]) {
    if (ids.length === 0) return;
    mutation.mutate(
      { ids: [...ids], action },
      {
        onSuccess: () => {
          showToast({
            title: selectionText(selectionToastKey(action), { count: ids.length }),
            duration: 3000,
          });
          onDone(action, ids);
        },
        onError: () => showToast({ title: selectionText('error'), tone: 'info' }),
      },
    );
  }

  return { run, pending: mutation.isPending };
}

/**
 * Tout le mode sélection d'une liste : la sélection, la barre d'actions et la confirmation de suppression.
 * Après une action réussie : on sort du mode sélection, puis `onAfter` (ex. sur ordinateur, fermer le fil
 * d'une conversation qu'on vient de supprimer).
 */
export function useSelectionMode(
  visibleIds: readonly string[],
  onAfter?: (action: ConversationAction, ids: readonly string[]) => void,
) {
  const [confirming, setConfirming] = useState(false);
  const selection = useConversationSelection(visibleIds, !confirming);
  const { stop } = selection;
  const actions = useConversationActions((action, ids) => {
    stop();
    onAfter?.(action, ids);
  });

  return {
    ...selection,
    pending: actions.pending,
    confirming,
    setConfirming,
    onAction(action: ConversationAction) {
      if (action === 'delete') {
        // Le toast de l'action précédente passerait par-dessus la confirmation : on le ferme.
        useToastStore.setState({ toasts: [] });
        setConfirming(true);
      } else actions.run(action, selection.selected);
    },
    confirmDelete() {
      setConfirming(false);
      actions.run('delete', selection.selected);
    },
  };
}
