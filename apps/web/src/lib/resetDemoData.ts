import type { QueryClient } from '@tanstack/react-query';

/**
 * true si l'application tourne avec les données mockées (MSW, `VITE_USE_MOCKS=true`),
 * false si elle parle à Supabase (les vraies données). Lu à chaque appel, pour que les
 * tests puissent changer de mode avec `vi.stubEnv`.
 */
export function usesMocks(): boolean {
  return import.meta.env.VITE_USE_MOCKS === 'true';
}

/**
 * Remet les données de démo à zéro (bouton « Réinitialiser les données de démo »).
 * L'import est dynamique : en production sans mocks, ce code n'est jamais téléchargé.
 */
export async function resetDemoData(queryClient: QueryClient) {
  if (!usesMocks()) return;
  const { mockDb } = await import('@afro/common/mocks');
  mockDb.reset();
  // Toutes les données en cache sont périmées : on les recharge.
  await queryClient.invalidateQueries();
}
