import {
  allVisibleSelected,
  keepVisibleSelection,
  selectionToastKey,
  toggleAllVisible,
  toggleSelected,
  useUpdateConversations,
  type ConversationAction,
} from '@afro/common';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler } from 'react-native';
import { useToastStore } from '@/stores/toasts';
import { useHideTabBar } from '../../navigation/tabBarStore';

/**
 * Le mode sélection de l'onglet Messages (« ⋮ » → « Choisir des discussions », ou appui long sur une
 * conversation). Même comportement que le site (`apps/web/.../useConversationSelection.ts`) ; la logique
 * (cocher, « Toutes » / « Aucune », ne garder que les conversations affichées) vient de `@afro/common`.
 *
 * - `visibleIds` : les conversations à l'écran (pastille et recherche comprises). Celles qui sortent de
 *   l'écran sont décochées : la sélection ne porte que sur ce qu'on voit.
 * - Pendant la sélection, la barre d'onglets en verre est cachée : la barre d'actions prend sa place.
 * - Le bouton « retour » d'Android quitte la sélection ; quitter l'écran aussi.
 * - Une action réussie : un seul appel au serveur, un toast court (« 2 discussions archivées »), et on
 *   sort du mode sélection. En cas d'erreur : un toast, et la sélection reste.
 * - « Supprimer » demande d'abord une confirmation (`confirming`).
 */
export function useSelectionMode(visibleIds: readonly string[]) {
  const { t } = useTranslation();
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const mutation = useUpdateConversations();
  const showToast = useToastStore((s) => s.show);

  // La pastille ou la recherche a changé : on décoche ce qui n'est plus à l'écran (pendant le rendu,
  // comme le conseille React, plutôt que dans un effet).
  const visibleKey = visibleIds.join(' ');
  const [seenKey, setSeenKey] = useState(visibleKey);
  if (seenKey !== visibleKey) {
    setSeenKey(visibleKey);
    setSelected((current) => keepVisibleSelection(current, visibleIds));
  }

  const stop = useCallback(() => {
    setActive(false);
    setSelected([]);
    setConfirming(false);
  }, []);

  useHideTabBar(active);

  // Quitter l'onglet (notification, lien…) quitte aussi la sélection : la barre d'onglets revient.
  useFocusEffect(useCallback(() => stop, [stop]));

  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      stop();
      return true;
    });
    return () => subscription.remove();
  }, [active, stop]);

  // Stables : la ligne de la liste est mémoïsée (`memo`), elle ne se redessine pas pour rien.
  const start = useCallback((firstId?: string) => {
    setSelected(firstId ? [firstId] : []);
    setActive(true);
  }, []);
  const toggle = useCallback(
    (id: string) => setSelected((current) => toggleSelected(current, id)),
    [],
  );

  function run(action: ConversationAction) {
    const ids = [...selected];
    if (ids.length === 0) return;
    mutation.mutate(
      { ids, action },
      {
        onSuccess: () => {
          showToast({
            title: t(`messages.selection.${selectionToastKey(action)}`, { count: ids.length }),
            duration: 3000,
          });
          stop();
        },
        onError: () => showToast({ title: t('messages.selection.error'), tone: 'info' }),
      },
    );
  }

  return {
    active,
    selected,
    allSelected: allVisibleSelected(selected, visibleIds),
    pending: mutation.isPending,
    confirming,
    /** Entrer dans le mode sélection, avec une conversation déjà cochée (appui long) ou aucune. */
    start,
    stop,
    toggle,
    toggleAll: () => setSelected((current) => toggleAllVisible(current, visibleIds)),
    onAction(action: ConversationAction) {
      if (action !== 'delete') return run(action);
      // Le toast de l'action précédente passerait par-dessus la confirmation : on le ferme.
      useToastStore.setState({ toasts: [] });
      setConfirming(true);
    },
    cancelDelete: () => setConfirming(false),
    confirmDelete() {
      setConfirming(false);
      run('delete');
    },
  };
}
