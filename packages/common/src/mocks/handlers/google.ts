import { delay, http, HttpResponse } from 'msw';
import { DEFAULT_ACCOUNT_TYPE } from '../../rules/accountType';
import { completeGoogleSignInInputSchema, startGoogleSignInInputSchema } from '../../schemas';
import type { User } from '../../types';
import type { MockDb } from '../db';
import { apiError, invalidInput } from './http';

/** Le code que la « page Google » simulée renvoie, et le compte Google de démo qu'il ouvre. */
export const DEMO_GOOGLE_CODE = 'demo-google';
export const DEMO_GOOGLE_EMAIL = 'google.demo@example.com';

/**
 * « Continuer avec Google » (S12), SIMULÉ : pas de vraie page Google, on revient tout de suite
 * sur la page de retour avec un code de démo. Le compte « Google » de démo est créé la première
 * fois, comme Supabase le fait avec un vrai compte Google.
 */
export function googleHandlers(db: MockDb) {
  return [
    http.post('*/api/auth/google/start', async ({ request }) => {
      await delay();
      const parsed = startGoogleSignInInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return invalidInput(parsed.error);
      const { redirectTo } = parsed.data;
      const separator = redirectTo.includes('?') ? '&' : '?';
      return HttpResponse.json({ url: `${redirectTo}${separator}code=${DEMO_GOOGLE_CODE}` });
    }),

    http.post('*/api/auth/google/complete', async ({ request }) => {
      await delay();
      const parsed = completeGoogleSignInInputSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!parsed.success) return invalidInput(parsed.error);
      if (parsed.data.code !== DEMO_GOOGLE_CODE) {
        return apiError(
          400,
          'google_sign_in_failed',
          'La connexion avec Google a échoué. Réessaie.',
        );
      }
      let user = db.data.users.find((u) => u.email === DEMO_GOOGLE_EMAIL);
      if (user && user.status !== 'active') {
        return apiError(403, 'account_inactive', 'Ce compte est suspendu.');
      }
      user ??= db.update((data) => {
        const at = db.now().toISOString();
        const channels = (on: boolean) => ({ email: on, push: false, sms: false });
        const created: User = {
          id: db.newId('user'),
          email: DEMO_GOOGLE_EMAIL,
          firstName: 'Awa',
          lastName: 'Google',
          accountType: parsed.data.accountType ?? DEFAULT_ACCOUNT_TYPE,
          isAdmin: false,
          authProvider: 'google',
          status: 'active',
          notificationPrefs: {
            quotes: channels(true),
            messages: channels(true),
            bookings: channels(true),
            marketing: channels(false),
          },
          tutorialPending: true,
          gettingStartedPending: true,
          createdAt: at,
          updatedAt: at,
        };
        data.users.push(created);
        return created;
      });
      return HttpResponse.json({ user, token: `demo:${user.id}` });
    }),
  ];
}
