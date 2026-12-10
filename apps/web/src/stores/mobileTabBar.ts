import { useEffect } from 'react';
import { create } from 'zustand';

interface MobileTabBarState {
  /** Nombre de composants affichés qui remplacent la barre d'onglets du bas par leur propre barre. */
  requests: number;
  request(): void;
  release(): void;
}

/**
 * La barre d'onglets en verre (téléphone), masquée le temps qu'une page pose sa propre barre en bas de
 * l'écran : la barre d'actions du mode sélection de la messagerie (Lu, Non lu, Archiver, Supprimer).
 */
export const useMobileTabBarStore = create<MobileTabBarState>()((set) => ({
  requests: 0,
  request: () => set(({ requests }) => ({ requests: requests + 1 })),
  release: () => set(({ requests }) => ({ requests: Math.max(0, requests - 1) })),
}));

/** Tant que `hidden` est vrai (et le composant affiché), la barre d'onglets du bas est masquée. */
export function useHideMobileTabBar(hidden: boolean) {
  useEffect(() => {
    if (!hidden) return;
    const { request, release } = useMobileTabBarStore.getState();
    request();
    return release;
  }, [hidden]);
}
