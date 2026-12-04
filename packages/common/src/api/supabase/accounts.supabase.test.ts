import { afterEach, describe, expect, it } from 'vitest';
import { seedUuid } from '../../mocks/seedSql';
import { DEMO_PASSWORD } from '../../schemas';
import { accountsContract } from '../contract/accounts.contract';
import { supabaseAdminForTests, setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « comptes » joués contre Supabase local : mêmes attentes que le faux serveur.
const harness = setupSupabaseHarness();
accountsContract(harness);

describe('comptes : cas propres à Supabase', () => {
  const admin = supabaseAdminForTests();
  const kevin = seedUuid('user-kevin');

  afterEach(async () => {
    await admin.from('profiles').update({ status: 'active' }).eq('id', kevin);
  });

  it('refuse la connexion d’un compte suspendu (et ferme la session)', async () => {
    const { data } = await admin.from('profiles').select('email').eq('id', kevin).single();
    await admin.from('profiles').update({ status: 'suspended' }).eq('id', kevin);
    const api = harness.newClient();
    await expect(
      api.signIn({ email: data!.email as string, password: DEMO_PASSWORD }),
    ).rejects.toMatchObject({ status: 403, code: 'account_inactive' });
    await expect(api.getMe()).rejects.toMatchObject({ status: 401 });
  });
});
