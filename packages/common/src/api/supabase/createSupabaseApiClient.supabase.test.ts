import { describe, expect, it } from 'vitest';
import { createSupabase, createSupabaseApiClient, pingSupabase } from './createSupabaseApiClient';
import { seedUuid } from '../../mocks/seedSql';
import { supabaseTestConfig } from './testConfig';

/**
 * Tests contre le Supabase LOCAL (`pnpm db:start`), lancés par `pnpm test:supabase`
 * et par la CI. Pas par `pnpm test` : ils ont besoin de Docker.
 */
describe('client Supabase (Supabase local)', () => {
  const supabase = createSupabase(supabaseTestConfig());

  it('parle à la base : ping répond « pong »', async () => {
    await expect(pingSupabase(supabase)).resolves.toBeUndefined();
  });

  it('signale une base injoignable', async () => {
    const nowhere = createSupabase({ url: 'http://127.0.0.1:1', publishableKey: 'x' });
    await expect(pingSupabase(nowhere)).rejects.toMatchObject({
      status: 503,
      code: 'supabase_unreachable',
    });
  });

  it('sans session, le client répond 401 (pas 501 : tout est branché)', async () => {
    const api = createSupabaseApiClient(
      createSupabase(supabaseTestConfig(), { persistSession: false }),
    );
    await expect(api.deleteMe()).rejects.toMatchObject({ status: 401 });
  });

  it('garde la session dans le stockage donné (AsyncStorage sur le téléphone, S11b)', async () => {
    // Un stockage asynchrone, comme AsyncStorage.
    const saved = new Map<string, string>();
    const storage = {
      getItem: async (key: string) => saved.get(key) ?? null,
      setItem: async (key: string, value: string) => void saved.set(key, value),
      removeItem: async (key: string) => void saved.delete(key),
    };
    const first = createSupabaseApiClient(createSupabase(supabaseTestConfig(), { storage }));
    await first.signInAsDemo(seedUuid('user-aissatou'));
    expect(saved.size).toBeGreaterThan(0);

    // L'app relancée : un nouveau client relit la session et reste connecté.
    const reopened = createSupabaseApiClient(createSupabase(supabaseTestConfig(), { storage }));
    expect((await reopened.getMe()).firstName).toBe('Aïssatou');
    await reopened.signOut();
  });
});
