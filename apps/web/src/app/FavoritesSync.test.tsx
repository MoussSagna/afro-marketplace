import { ApiClientProvider, ApiError, type ApiClient, type User } from '@afro/common';
import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';
import { FavoritesSync } from './FavoritesSync';

/** Un faux compte côté serveur : ses favoris, et les appels reçus. */
function fakeAccount(remote: string[], { unpublished = [] as string[] } = {}) {
  const saved = [...remote];
  const api = {
    listFavorites: vi.fn(async () => [...saved]),
    addFavorite: vi.fn(async (id: string) => {
      if (unpublished.includes(id)) throw new ApiError(404, 'Introuvable', 'provider_not_found');
      if (!saved.includes(id)) saved.unshift(id);
    }),
    removeFavorite: vi.fn(async (id: string) => {
      saved.splice(saved.indexOf(id), 1);
    }),
  };
  return { api, saved, client: api as unknown as ApiClient };
}

const signIn = (id = 'user-awa') =>
  act(() =>
    useSessionStore
      .getState()
      .signIn({ user: { id, accountType: 'client', isAdmin: false } as User, token: 't' }),
  );

describe('FavoritesSync (favoris reliés au compte)', () => {
  beforeEach(() => {
    useSessionStore.getState().signOut();
    useFavoritesStore.getState().clear();
  });
  afterEach(() => useSessionStore.getState().signOut());

  it('à la connexion, fusionne les favoris de l’appareil et du compte', async () => {
    const { api, saved, client } = fakeAccount(['prov-compte'], { unpublished: ['prov-retire'] });
    useFavoritesStore.getState().setIds(['prov-local', 'prov-retire', 'prov-compte']);
    render(
      <ApiClientProvider client={client}>
        <FavoritesSync />
      </ApiClientProvider>,
    );
    expect(api.listFavorites).not.toHaveBeenCalled();

    signIn();
    // Le prestataire retiré du site est refusé par le serveur : il sort des favoris.
    await waitFor(() =>
      expect(useFavoritesStore.getState().ids).toEqual(['prov-local', 'prov-compte']),
    );
    expect(saved).toEqual(['prov-local', 'prov-compte']);
    expect(api.addFavorite).toHaveBeenCalledTimes(2);
  });

  it('envoie chaque clic sur le cœur, et vide la liste à la déconnexion', async () => {
    const { api, saved, client } = fakeAccount(['prov-a']);
    render(
      <ApiClientProvider client={client}>
        <FavoritesSync />
      </ApiClientProvider>,
    );
    signIn();
    await waitFor(() => expect(useFavoritesStore.getState().ids).toEqual(['prov-a']));

    act(() => useFavoritesStore.getState().toggle('prov-b'));
    await waitFor(() => expect(saved).toEqual(['prov-b', 'prov-a']));
    act(() => useFavoritesStore.getState().toggle('prov-a'));
    await waitFor(() => expect(saved).toEqual(['prov-b']));
    expect(api.removeFavorite).toHaveBeenCalledWith('prov-a');

    act(() => useSessionStore.getState().signOut());
    expect(useFavoritesStore.getState().ids).toEqual([]);
    // Rien n'est retiré du compte en se déconnectant.
    expect(saved).toEqual(['prov-b']);
  });

  it('hors ligne, garde les favoris de l’appareil', async () => {
    const { api, client } = fakeAccount([]);
    api.listFavorites.mockRejectedValue(new TypeError('Failed to fetch'));
    useFavoritesStore.getState().setIds(['prov-local']);
    render(
      <ApiClientProvider client={client}>
        <FavoritesSync />
      </ApiClientProvider>,
    );
    signIn();
    await waitFor(() => expect(api.listFavorites).toHaveBeenCalled());
    act(() => useFavoritesStore.getState().toggle('prov-b'));
    expect(useFavoritesStore.getState().ids).toEqual(['prov-b', 'prov-local']);
    expect(api.addFavorite).not.toHaveBeenCalled();
  });
});
