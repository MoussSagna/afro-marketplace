import { mockDb } from '@afro/common/mocks';
import { QueryClient } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/AppProviders';
import { signInForTest } from '@/test/renderRoute';
import { useEventSearchContext } from './useEventSearchContext';

/** Le hook, rendu à une adresse donnée, avec le vrai client d'API (et MSW). */
function renderAt(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppProviders queryClient={queryClient}>
      <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
    </AppProviders>
  );
  return { queryClient, ...renderHook(() => useEventSearchContext(), { wrapper }) };
}

/** Aucune requête lancée : une requête désactivée (`enabled: false`) reste au repos, sans données. */
const nothingFetched = (queryClient: QueryClient) =>
  queryClient
    .getQueryCache()
    .getAll()
    .every(
      (query) =>
        query.state.fetchStatus === 'idle' && query.state.dataUpdatedAt === 0 && !query.state.error,
    );

describe('useEventSearchContext', () => {
  it('événement valide : l’événement et ses prestataires', async () => {
    signInForTest('user-aissatou');
    const { result } = renderAt('/recherche?evenement=evt-mariage-aissatou');
    expect(result.current).toBeNull(); // pendant le chargement
    await waitFor(() => expect(result.current?.event.name).toBe('Mariage de Aïssatou'));
    expect(result.current?.providers.map((p) => p.provider.slug)).toContain('saveurs-de-dakar');
  });

  it('sans paramètre evenement : null, aucune requête', () => {
    signInForTest('user-aissatou');
    const { result, queryClient } = renderAt('/recherche?ville=Paris');
    expect(result.current).toBeNull();
    expect(nothingFetched(queryClient)).toBe(true);
  });

  it('événement introuvable : null, sans erreur', async () => {
    signInForTest('user-aissatou');
    const { result, queryClient } = renderAt('/recherche?evenement=evt-inconnu');
    await waitFor(() =>
      expect(queryClient.getQueryCache().getAll()[0]?.state.status).toBe('error'),
    );
    expect(result.current).toBeNull();
  });

  it('événement supprimé : null', async () => {
    signInForTest('user-aissatou');
    const wedding = mockDb.data.events.find((e) => e.id === 'evt-mariage-aissatou')!;
    wedding.deletedAt = '2026-12-01T10:00:00.000Z';
    const { result, queryClient } = renderAt('/recherche?evenement=evt-mariage-aissatou');
    await waitFor(() =>
      expect(queryClient.getQueryCache().getAll()[0]?.state.status).toBe('error'),
    );
    expect(result.current).toBeNull();
  });

  it('événement d’un autre compte : null', async () => {
    signInForTest('user-ibrahim');
    const { result, queryClient } = renderAt('/recherche?evenement=evt-mariage-aissatou');
    await waitFor(() =>
      expect(queryClient.getQueryCache().getAll()[0]?.state.status).toBe('error'),
    );
    expect(result.current).toBeNull();
  });

  it('sans connexion, ou avec un compte prestataire : null, l’événement n’est pas chargé', () => {
    const visitor = renderAt('/recherche?evenement=evt-mariage-aissatou');
    expect(visitor.result.current).toBeNull();
    expect(nothingFetched(visitor.queryClient)).toBe(true);
    visitor.unmount();

    signInForTest('user-saveurs-de-dakar');
    const provider = renderAt('/recherche?evenement=evt-mariage-aissatou');
    expect(provider.result.current).toBeNull();
    expect(nothingFetched(provider.queryClient)).toBe(true);
  });
});
