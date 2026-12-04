import { describe, expect, it } from 'vitest';
import { DEMO_GOOGLE_EMAIL } from '../../mocks/handlers';
import { googleContract } from './google.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « Google » joués contre le faux serveur (MSW).
const h = setupMockHarness();
googleContract(h);

describe('connexion avec Google simulée (faux serveur)', () => {
  it('revient tout de suite avec un code de démo, qui ouvre le compte Google de démo', async () => {
    const api = h.newClient();
    const { url } = await api.startGoogleSignIn({
      redirectTo: 'https://wenzee.example/connexion/google?retour=%2Ffavoris',
    });
    const back = new URL(url);
    expect(back.pathname).toBe('/connexion/google');
    expect(back.searchParams.get('retour')).toBe('/favoris');

    const first = await api.completeGoogleSignIn({ code: back.searchParams.get('code')! });
    expect(first.user).toMatchObject({ email: DEMO_GOOGLE_EMAIL, authProvider: 'google' });
    // La 2e fois, c'est le même compte (pas un doublon).
    const again = await h
      .newClient()
      .completeGoogleSignIn({ code: back.searchParams.get('code')! });
    expect(again.user.id).toBe(first.user.id);
  });
});
