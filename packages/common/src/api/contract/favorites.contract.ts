import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { DEMO_PASSWORD } from '../../schemas';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

/** Favoris liés au compte (S10b). Chaque scénario part d'un compte NEUF (aucun favori). */
export function favoritesContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const idOf = (slug: string) => h.id(seed.providers.find((p) => p.slug === slug)!.id);
  const unpublishedId = () => h.id(seed.providers.find((p) => p.status !== 'published')!.id);

  async function signedUp(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('favoris');
    await api.signUp({
      firstName: 'Awa',
      lastName: 'Test',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
    });
    await api.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    return api;
  }

  describe('favoris du compte', () => {
    it('ajouter, lister (le plus récent d’abord) et retirer', async () => {
      const api = await signedUp();
      expect(await api.listFavorites()).toEqual([]);
      await api.addFavorite(idOf('saveurs-de-dakar'));
      await api.addFavorite(idOf('studio-sankofa'));
      // Déjà en favori : sans effet.
      await api.addFavorite(idOf('saveurs-de-dakar'));
      expect(await api.listFavorites()).toEqual([idOf('studio-sankofa'), idOf('saveurs-de-dakar')]);

      await api.removeFavorite(idOf('saveurs-de-dakar'));
      await api.removeFavorite(idOf('saveurs-de-dakar'));
      expect(await api.listFavorites()).toEqual([idOf('studio-sankofa')]);
    });

    it('seulement des prestataires publiés ; chacun ses favoris ; connexion requise', async () => {
      const api = await signedUp();
      const hidden = await errorOf(api.addFavorite(unpublishedId()));
      expect(hidden).toMatchObject({ status: 404, code: 'provider_not_found' });
      const unknown = await errorOf(api.addFavorite(h.unknownUserId()));
      expect(unknown).toMatchObject({ status: 404, code: 'provider_not_found' });

      await api.addFavorite(idOf('saveurs-de-dakar'));
      const other = await signedUp();
      expect(await other.listFavorites()).toEqual([]);

      const anonymous = await errorOf(h.newClient().listFavorites());
      expect(anonymous).toMatchObject({ status: 401, code: 'unauthenticated' });
    });
  });
}
