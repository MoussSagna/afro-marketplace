import { describe, expect, it } from 'vitest';
import { googleContract } from '../contract/google.contract';
import { createSupabase, createSupabaseApiClient } from './createSupabaseApiClient';
import { setupSupabaseHarness } from './supabaseHarness';
import { supabaseTestConfig } from './testConfig';

// Les scénarios « Google » joués contre Supabase local.
googleContract(setupSupabaseHarness());

describe('connexion avec Google (Supabase local)', () => {
  it('l’adresse mène à Google via Supabase, avec le retour et une preuve PKCE', async () => {
    const api = createSupabaseApiClient(
      createSupabase(supabaseTestConfig(), { persistSession: false }),
    );
    const redirectTo = 'https://wenzee.example/connexion/google';
    const url = new URL((await api.startGoogleSignIn({ redirectTo })).url);
    expect(url.pathname).toBe('/auth/v1/authorize');
    expect(url.searchParams.get('provider')).toBe('google');
    expect(url.searchParams.get('redirect_to')).toBe(redirectTo);
    expect(url.searchParams.get('code_challenge')).toBeTruthy();
  });
});
