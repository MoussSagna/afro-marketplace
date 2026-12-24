import { describe, expect, it } from 'vitest';
import type { PushDeviceInput } from '../../types';
import { ApiError } from '../ApiClient';
import type { ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

/**
 * Les téléphones prévenus par notification push (sprint 15). L'API ne les relit pas : qui possède
 * quel téléphone est vérifié dans `pushDevices.mock.test.ts` et dans le test SQL `24_appareils_push`.
 */
export function pushDevicesContract(h: ContractHarness) {
  const phone = (): PushDeviceInput => ({
    token: `ExponentPushToken[test-${Math.random().toString(36).slice(2)}]`,
    platform: 'ios',
  });

  describe('téléphones prévenus par notification push', () => {
    it('enregistrer puis retirer son téléphone, plusieurs fois sans erreur', async () => {
      const api = h.newClient();
      await api.signInAsDemo(h.id('user-aissatou'));
      const device = phone();
      await expect(api.registerPushDevice(device)).resolves.toBeUndefined();
      await expect(api.registerPushDevice(device)).resolves.toBeUndefined();
      await expect(api.unregisterPushDevice(device.token)).resolves.toBeUndefined();
      await expect(api.unregisterPushDevice(device.token)).resolves.toBeUndefined();
    });

    it('refuse un jeton qui ne vient pas d’Expo, et demande d’être connecté', async () => {
      const api = h.newClient();
      const anonymous = { status: 401, code: 'unauthenticated' };
      expect(await errorOf(api.registerPushDevice(phone()))).toMatchObject(anonymous);
      expect(await errorOf(api.unregisterPushDevice(phone().token))).toMatchObject(anonymous);

      await api.signInAsDemo(h.id('user-aissatou'));
      const invalid = await errorOf(api.registerPushDevice({ ...phone(), token: 'abc' }));
      expect(invalid).toMatchObject({ status: 400, code: 'invalid_input' });
    });
  });
}
