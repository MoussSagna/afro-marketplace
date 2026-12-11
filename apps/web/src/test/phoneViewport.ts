import { afterEach, beforeEach, vi } from 'vitest';
import { PHONE_QUERY } from '@/hooks/useIsPhone';

/**
 * Simule un téléphone dans les tests (jsdom n'a pas `matchMedia`) : la requête « moins de 768 px »
 * (`useIsPhone`) répond oui. À appeler en haut d'un fichier de test.
 */
export function simulatePhoneViewport() {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === PHONE_QUERY,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        onchange: null,
        dispatchEvent: () => false,
      })),
    );
  });
  afterEach(() => vi.unstubAllGlobals());
}
