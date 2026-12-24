import { delay, http, HttpResponse } from 'msw';
import { pushDeviceInputSchema } from '../../schemas';
import type { MockDb } from '../db';
import { apiError, currentUser } from './http';

/**
 * Les téléphones qui reçoivent les notifications push (sprint 15). En démo, on les note mais rien
 * n'est envoyé. Un téléphone n'appartient qu'à un compte : le dernier qui s'y est connecté.
 */
export function pushDeviceHandlers(db: MockDb) {
  const authError = () => apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');

  return [
    http.post('*/api/me/push-devices', async ({ request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return authError();
      const parsed = pushDeviceInputSchema.safeParse(await request.json());
      if (!parsed.success) {
        return apiError(
          400,
          'invalid_input',
          parsed.error.issues[0]?.message ?? 'Données invalides.',
        );
      }
      db.update((data) => {
        data.pushDevices = data.pushDevices.filter((d) => d.token !== parsed.data.token);
        data.pushDevices.push({ ...parsed.data, userId: user.id });
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.delete('*/api/me/push-devices/:token', async ({ params, request }) => {
      await delay();
      const user = currentUser(db, request);
      if (!user) return authError();
      db.update((data) => {
        data.pushDevices = data.pushDevices.filter(
          (d) => !(d.userId === user.id && d.token === params.token),
        );
      });
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
