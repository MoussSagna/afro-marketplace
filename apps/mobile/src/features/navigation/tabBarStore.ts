import { useEffect } from 'react';
import { create } from 'zustand';

interface TabBarState {
  /** true : la barre est rétractée en un rond (on a fait défiler vers le bas). */
  collapsed: boolean;
  collapse(): void;
  expand(): void;
  /**
   * Le nombre d'écrans qui demandent de cacher la barre (ex. le mode sélection de Messages, qui pose sa
   * barre d'actions à la place). Un compteur plutôt qu'un oui/non : deux demandes ne se marchent pas dessus.
   */
  hiddenBy: number;
  hide(): void;
  show(): void;
}

/**
 * L'état de la barre d'onglets, partagé entre la barre et les écrans qui défilent.
 * Un petit store Zustand (comme la session) : l'écran dit « on descend », la barre se rétracte.
 */
export const useTabBarStore = create<TabBarState>()((set) => ({
  collapsed: false,
  collapse: () => set({ collapsed: true }),
  expand: () => set({ collapsed: false }),
  hiddenBy: 0,
  hide: () => set((s) => ({ hiddenBy: s.hiddenBy + 1 })),
  show: () => set((s) => ({ hiddenBy: Math.max(0, s.hiddenBy - 1) })),
}));

/** Cache la barre d'onglets tant que `hidden` est vrai (et la rend en quittant l'écran). */
export function useHideTabBar(hidden: boolean) {
  useEffect(() => {
    if (!hidden) return;
    const { hide, show } = useTabBarStore.getState();
    hide();
    return show;
  }, [hidden]);
}
