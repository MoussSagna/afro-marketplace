import { describe, expect, it } from 'vitest';
import { ApiError } from '../ApiClient';
import { NOT_IMPLEMENTED, withNotImplemented } from './withNotImplemented';

describe('withNotImplemented', () => {
  it('utilise les opérations déjà écrites', async () => {
    const client = withNotImplemented({ listCategories: async () => [] });
    await expect(client.listCategories()).resolves.toEqual([]);
  });

  it('rejette les autres avec une ApiError 501 « not_implemented »', async () => {
    const client = withNotImplemented({});
    const error = await client.getMe().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 501, code: NOT_IMPLEMENTED });
    expect((error as ApiError).message).toContain('getMe');
  });

  it('ne se fait pas passer pour une promesse', async () => {
    const client = withNotImplemented({});
    // Si le client avait une méthode `then`, `await` l'appellerait et resterait bloqué.
    await expect(Promise.resolve(client)).resolves.toBe(client);
  });
});
