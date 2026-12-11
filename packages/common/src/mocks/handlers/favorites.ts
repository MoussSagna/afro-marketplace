import { delay, http, HttpResponse } from 'msw';
import { canAccessClientArea } from '../../rules/accountType';
import type { MockDb } from '../db';
import { accountTypeError, apiError, currentUser } from './http';

/**
 * Favoris liés au compte (S10b). Avant, le site et l'app les gardaient seulement dans le
 * navigateur ou le téléphone ; ils les synchronisent maintenant avec le compte connecté.
 */
export function favoriteHandlers(db: MockDb) {
  const authError = () => apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

  return [
    http.get('*/api/me/favorites', async ({ request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return authError();
      // Ajoutés dans l'ordre : on lit la liste à l'envers (le plus récent d'abord).
      const ids = db.data.favorites
        .filter((f) => f.userId === user.id)
        .map((f) => f.providerId)
        .reverse();
      return HttpResponse.json(ids);
    }),

    http.put('*/api/me/favorites/:providerId', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return authError();
      if (!canAccessClientArea(user)) return accountTypeError('clientOnly');
      const provider = db.data.providers.find((p) => p.id === params.providerId);
      if (!provider || provider.status !== 'published') {
        return apiError(404, 'provider_not_found', 'Prestataire introuvable.');
      }
      const already = db.data.favorites.some(
        (f) => f.userId === user.id && f.providerId === provider.id,
      );
      if (!already) {
        db.update((data) => {
          data.favorites.push({
            userId: user.id,
            providerId: provider.id,
            createdAt: db.now().toISOString(),
          });
        });
      }
      return new HttpResponse(null, { status: 204 });
    }),

    http.delete('*/api/me/favorites/:providerId', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return authError();
      db.update((data) => {
        data.favorites = data.favorites.filter(
          (f) => !(f.userId === user.id && f.providerId === params.providerId),
        );
      });
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
