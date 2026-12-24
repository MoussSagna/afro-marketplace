import { describe, expect, it } from 'vitest';
import { mockDb } from '../../mocks';
import { pushDevicesContract } from './pushDevices.contract';
import { setupMockHarness } from './mockHarness';

const h = setupMockHarness();

// Les scénarios « téléphones » joués contre le faux serveur (MSW).
pushDevicesContract(h);

describe('à qui est le téléphone (faux serveur)', () => {
  const device = { token: 'ExponentPushToken[partage]', platform: 'android' } as const;

  it('au dernier compte qui s’y est connecté, et lui seul peut le retirer', async () => {
    const aissatou = h.newClient();
    await aissatou.signInAsDemo('user-aissatou');
    await aissatou.registerPushDevice(device);

    const dakar = h.newClient();
    await dakar.signInAsDemo('user-saveurs-de-dakar');
    await dakar.registerPushDevice(device);
    const owned = [{ ...device, userId: 'user-saveurs-de-dakar' }];
    expect(mockDb.data.pushDevices).toEqual(owned);

    await aissatou.unregisterPushDevice(device.token);
    expect(mockDb.data.pushDevices).toEqual(owned);
    await dakar.unregisterPushDevice(device.token);
    expect(mockDb.data.pushDevices).toEqual([]);
  });
});
