import { useEffect } from 'react';
import { create } from 'zustand';

export interface RequestCounterState {
  /** Nombre de composants affichés qui font la demande en ce moment. */
  requests: number;
  request(): void;
  release(): void;
}

/**
 * Un compteur de « demandes » partagé entre composants : la navbar transparente, la navbar masquée sur téléphone,
 * la barre d'onglets du bas masquée… Chaque composant qui en a besoin s'inscrit tant qu'il est affiché ; l'effet
 * est actif tant qu'au moins un composant est inscrit (`requests > 0`). Compter plutôt qu'un simple booléen évite
 * qu'un composant qui disparaît annule la demande d'un autre encore affiché.
 *
 * Renvoie le store (lu par celui qui applique l'effet) et le hook à appeler par ceux qui le demandent.
 */
export function createRequestCounter() {
  const useStore = create<RequestCounterState>()((set) => ({
    requests: 0,
    request: () => set(({ requests }) => ({ requests: requests + 1 })),
    release: () => set(({ requests }) => ({ requests: Math.max(0, requests - 1) })),
  }));

  /** Inscrit le composant tant que `enabled` est vrai et qu'il est affiché. */
  function useRequest(enabled: boolean) {
    useEffect(() => {
      if (!enabled) return;
      const { request, release } = useStore.getState();
      request();
      return release;
    }, [enabled]);
  }

  return { useStore, useRequest };
}
