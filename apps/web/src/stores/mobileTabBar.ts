import { createRequestCounter } from './requestCounter';

/**
 * La barre d'onglets en verre (téléphone), masquée le temps qu'une page pose sa propre barre en bas de
 * l'écran : la barre d'actions du mode sélection de la messagerie (Lu, Non lu, Archiver, Supprimer).
 */
const mobileTabBar = createRequestCounter();

export const useMobileTabBarStore = mobileTabBar.useStore;

/** Tant que `hidden` est vrai (et le composant affiché), la barre d'onglets du bas est masquée. */
export function useHideMobileTabBar(hidden: boolean) {
  mobileTabBar.useRequest(hidden);
}
