import { ApiError } from '@afro/common';
import { describe, expect, it } from 'vitest';
import { createAppApiClient } from './apiClient';

describe('createAppApiClient', () => {
  it('en mode mock, parle aux données fictives (MSW)', async () => {
    const api = await createAppApiClient({ VITE_USE_MOCKS: 'true' });
    const categories = await api.listCategories();
    expect(categories.length).toBeGreaterThan(0);
  });

  it('en mode Supabase, renvoie le client Supabase (une opération pas encore branchée répond 501)', async () => {
    const api = await createAppApiClient({
      VITE_USE_MOCKS: 'false',
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
    });
    await expect(api.createQuoteRequest({} as never)).rejects.toMatchObject({
      status: 501,
      code: 'not_implemented',
    });
    await expect(api.getMe()).rejects.toBeInstanceOf(ApiError);
  });

  it('refuse de démarrer en mode Supabase sans URL ni clé', async () => {
    await expect(createAppApiClient({ VITE_USE_MOCKS: 'false' })).rejects.toThrow(
      /VITE_SUPABASE_URL/,
    );
  });
});
