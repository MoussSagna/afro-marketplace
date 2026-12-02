import { describe, expect, it } from 'vitest';
import { resolveApiMode } from './apiMode';

describe('resolveApiMode', () => {
  it('choisit les mocks quand useMocks vaut « true »', () => {
    expect(resolveApiMode({ useMocks: 'true', supabaseUrl: 'http://x' })).toEqual({
      mode: 'mock',
    });
  });

  it('choisit Supabase sinon, avec l’URL et la clé (espaces retirés)', () => {
    expect(
      resolveApiMode({
        useMocks: 'false',
        supabaseUrl: ' http://127.0.0.1:54321 ',
        supabasePublishableKey: 'sb_publishable_abc',
      }),
    ).toEqual({
      mode: 'supabase',
      url: 'http://127.0.0.1:54321',
      publishableKey: 'sb_publishable_abc',
    });
  });

  it('refuse le mode Supabase sans URL ou sans clé', () => {
    expect(() => resolveApiMode({ useMocks: 'false' })).toThrow(/VITE_SUPABASE_URL/);
    expect(() =>
      resolveApiMode({ supabaseUrl: 'http://127.0.0.1:54321', supabasePublishableKey: ' ' }),
    ).toThrow(/clé publique/);
  });
});
