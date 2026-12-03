import { describe, expect, it } from 'vitest';
import { createSupabase, createSupabaseApiClient, pingSupabase } from './createSupabaseApiClient';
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
});
