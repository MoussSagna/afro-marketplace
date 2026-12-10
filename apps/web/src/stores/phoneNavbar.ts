import { useEffect } from 'react';
import { create } from 'zustand';

interface PhoneNavbarState {
  /** Nombre de composants affichés qui remplacent la navbar par leur propre en-tête sur téléphone. */
  requests: number;
  request(): void;
  release(): void;
}

/**
 * La navbar du haut, masquée sur téléphone (moins de 768 px) par une page qui a son propre en-tête
 * (`MobilePageHeader` : fiche prestataire, « Mon événement »…, comme dans l'app mobile).
 *
 * Comme `useOverlayNavbar` : c'est l'en-tête de la page qui la demande, seulement quand il est réellement affiché.
 * Une page en chargement, en erreur ou une 404 gardent donc la navbar (sinon : plus aucune navigation).
 * Tablette et ordinateur : la navbar ne change pas.
 */
export const usePhoneNavbarStore = create<PhoneNavbarState>()((set) => ({
  requests: 0,
  request: () => set(({ requests }) => ({ requests: requests + 1 })),
  release: () => set(({ requests }) => ({ requests: Math.max(0, requests - 1) })),
}));

/**
 * À appeler dans l'en-tête qui remplace la navbar : elle est masquée sur téléphone tant qu'il est affiché.
 * `enabled = false` : l'en-tête de secours de la navbar elle-même (`PhoneFallbackHeader`), qui ne compte pas.
 */
export function useHidePhoneNavbar(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const { request, release } = usePhoneNavbarStore.getState();
    request();
    return release;
  }, [enabled]);
}
