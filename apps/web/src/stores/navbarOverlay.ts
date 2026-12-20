import { createRequestCounter } from './requestCounter';

/**
 * La navbar transparente, posée sur une photo plein écran, hors de l'accueil.
 *
 * Sur l'accueil, c'est l'adresse (`/`) qui l'active. Ailleurs, c'est la page qui la demande, seulement
 * quand sa photo est réellement affichée (ex. la couverture de la fiche prestataire) : une page en erreur
 * ou une 404 gardent la navbar brune, lisible sur fond clair.
 */
const navbarOverlay = createRequestCounter();

export const useNavbarOverlayStore = navbarOverlay.useStore;

/** À appeler dans le composant de la photo : la navbar est transparente tant qu'il est affiché. */
export function useOverlayNavbar(enabled = true) {
  navbarOverlay.useRequest(enabled);
}
