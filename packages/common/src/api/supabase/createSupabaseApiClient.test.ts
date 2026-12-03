import { describe, expect, it } from 'vitest';
import { createHttpApiClient } from '../httpApiClient';
import { createSupabase, supabaseOperations } from './createSupabaseApiClient';

describe('client Supabase', () => {
  it('toutes les opérations de l’ApiClient sont branchées (S10)', () => {
    // Le client HTTP (faux serveur) implémente toute l'interface : on compare les noms.
    const expected = Object.keys(createHttpApiClient()).sort();
    const supabase = createSupabase(
      { url: 'http://127.0.0.1:1', publishableKey: 'x' },
      {
        persistSession: false,
      },
    );
    const written = Object.keys(supabaseOperations(supabase)).sort();
    expect(expected.filter((name) => !written.includes(name))).toEqual([]);
  });
});
