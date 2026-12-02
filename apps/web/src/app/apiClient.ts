import { createHttpApiClient, resolveApiMode, type ApiClient } from '@afro/common';
import { useSessionStore } from '@/stores/session';

/** Les variables d'environnement du site qui choisissent la source des données. */
export interface WebApiEnv {
  VITE_USE_MOCKS?: string;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}

/**
 * Le client API du site, selon les variables d'environnement :
 * - VITE_USE_MOCKS=true : client HTTP vers /api, servi par MSW (données fictives) ;
 * - sinon : client Supabase (VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY).
 *
 * Supabase est importé à la demande : en mode mock, supabase-js n'est pas téléchargé.
 */
export async function createAppApiClient(env: WebApiEnv): Promise<ApiClient> {
  const apiMode = resolveApiMode({
    useMocks: env.VITE_USE_MOCKS,
    supabaseUrl: env.VITE_SUPABASE_URL,
    supabasePublishableKey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
  });

  if (apiMode.mode === 'mock') {
    // Chaque appel envoie le jeton de la session en cours (lu au moment de l'appel).
    return createHttpApiClient({ getToken: () => useSessionStore.getState().token });
  }

  const { createSupabase, createSupabaseApiClient } = await import('@afro/common/supabase');
  return createSupabaseApiClient(createSupabase(apiMode));
}
