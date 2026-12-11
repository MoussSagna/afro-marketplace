import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '../../schemas';
import { freshEmail } from '../contract/harness';
import { accountForm, myAccountContract, PNG_DATA_URL } from '../contract/myAccount.contract';
import { createSupabase, createSupabaseApiClient } from './createSupabaseApiClient';
import { setupSupabaseHarness, supabaseAdminForTests } from './supabaseHarness';
import { supabaseTestEnv } from './testConfig';

// Les scénarios « mon compte » (photo, suppression RGPD) joués contre Supabase local.
const h = setupSupabaseHarness();
myAccountContract(h);

describe('fichiers et connexion (Supabase seulement)', () => {
  async function signedUp() {
    const api = createSupabaseApiClient(
      createSupabase(supabaseTestEnv(), { persistSession: false }),
    );
    const email = freshEmail('fichiers');
    await api.signUp({
      firstName: 'Awa',
      lastName: 'Test',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
    });
    await api.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    return { api, me: await api.getMe() };
  }

  const status = async (url: string) => (await fetch(url)).status;

  it('la photo est rangée dans « avatars/<compte> » ; l’ancienne est effacée', async () => {
    const { api, me } = await signedUp();
    const first = (await api.updateMe(accountForm(me, { avatarUrl: PNG_DATA_URL }))).avatarUrl!;
    expect(first).toContain(`/storage/v1/object/public/avatars/${me.id}/`);
    expect(await status(first)).toBe(200);

    const second = (await api.updateMe(accountForm(me, { avatarUrl: PNG_DATA_URL }))).avatarUrl!;
    expect(second).not.toBe(first);
    expect(await status(second)).toBe(200);
    expect(await status(first)).not.toBe(200);
  });

  it('supprimer le compte efface la photo et anonymise la connexion', async () => {
    const { api, me } = await signedUp();
    const photo = (await api.updateMe(accountForm(me, { avatarUrl: PNG_DATA_URL }))).avatarUrl!;
    await api.deleteMe();
    expect(await status(photo)).not.toBe(200);

    const { data } = await supabaseAdminForTests().auth.admin.getUserById(me.id);
    expect(data.user?.email).toBe(`supprime-${me.id}@wenzee.invalid`);
    expect(data.user?.identities ?? []).toEqual([]);
  });
});
