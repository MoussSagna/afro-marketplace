import { createRequestCounter } from './requestCounter';

/**
 * La navbar du haut, masquée sur téléphone (moins de 768 px) par une page qui a son propre en-tête
 * (`MobilePageHeader` : fiche prestataire, « Mon événement »…, comme dans l'app mobile).
 *
 * Comme `useOverlayNavbar` : c'est l'en-tête de la page qui la demande, seulement quand il est réellement affiché.
 * Une page en chargement, en erreur ou une 404 gardent donc la navbar (sinon : plus aucune navigation).
 * Tablette et ordinateur : la navbar ne change pas.
 */
const phoneNavbar = createRequestCounter();

export const usePhoneNavbarStore = phoneNavbar.useStore;

/**
 * À appeler dans l'en-tête qui remplace la navbar : elle est masquée sur téléphone tant qu'il est affiché.
 * `enabled = false` : l'en-tête de secours de la navbar elle-même (`PhoneFallbackHeader`), qui ne compte pas.
 */
export function useHidePhoneNavbar(enabled = true) {
  phoneNavbar.useRequest(enabled);
}
