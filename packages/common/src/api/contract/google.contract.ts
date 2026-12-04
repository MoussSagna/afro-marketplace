import { describe, expect, it } from 'vitest';
import { ApiError } from '../ApiClient';
import type { ContractHarness } from './harness';

/**
 * Connexion avec Google (S12) : ce qui se teste sans vrai compte Google. Le parcours complet
 * (code reçu au retour) est testé sur le faux serveur seulement (google.mock.test.ts).
 */
export function googleContract(h: ContractHarness) {
  const redirectTo = 'https://wenzee.example/connexion/google?retour=%2Ffavoris';

  describe('connexion avec Google', () => {
    it('donne l’adresse de la page à ouvrir', async () => {
      const { url } = await h.newClient().startGoogleSignIn({ redirectTo });
      expect(() => new URL(url)).not.toThrow();
    });

    it('refuse un code inconnu au retour', async () => {
      const error = await h
        .newClient()
        .completeGoogleSignIn({ code: 'pas-un-vrai-code' })
        .catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 400, code: 'google_sign_in_failed' });
    });

    it('refuse une demande sans adresse de retour', async () => {
      const error = await h
        .newClient()
        .startGoogleSignIn({ redirectTo: '' })
        .catch((e: unknown) => e);
      expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
    });
  });
}
