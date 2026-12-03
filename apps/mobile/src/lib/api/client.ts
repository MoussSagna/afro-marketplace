// Avant msw et supabase-js : les API web qui manquent au téléphone (voir lib/polyfills).
import '@/lib/polyfills';
import { createHttpApiClient, resolveApiMode, type ApiClient } from '@afro/common';
import { handlers } from '@afro/common/mocks';
import { createSupabase, createSupabaseApiClient } from '@afro/common/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { useSessionStore } from '@/stores/session';
import { createMockFetch } from './mockFetch';

/**
 * D'où viennent les données de l'app, comme sur le site (S11b) :
 * - EXPO_PUBLIC_USE_MOCKS=true, ou rien de réglé : les données de démo, en mémoire dans le téléphone ;
 * - EXPO_PUBLIC_USE_MOCKS=false : Supabase (EXPO_PUBLIC_SUPABASE_URL + EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
 *   la clé PUBLIQUE seulement). Expo remplace ces variables à la construction de l'app : il faut
 *   les écrire telles quelles (`process.env.EXPO_PUBLIC_…`).
 */
export const apiMode = resolveApiMode({
  useMocks: process.env.EXPO_PUBLIC_USE_MOCKS ?? 'true',
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

/** Vrai quand l'app tourne sur les données de démo du téléphone (« Réinitialiser » a un sens). */
export const usesDemoData = apiMode.mode === 'mock';

function createApiClient(): ApiClient {
  if (apiMode.mode === 'mock') {
    // Le MÊME client que le site (`createHttpApiClient`), seul le `fetch` change : il répond
    // avec les données de démo. Chaque appel envoie le jeton de la session en cours.
    return createHttpApiClient({
      fetchFn: createMockFetch(handlers),
      getToken: () => useSessionStore.getState().token,
    });
  }
  // La session Supabase est gardée dans le téléphone (AsyncStorage) : on reste connecté.
  const supabase = createSupabase(apiMode, { storage: AsyncStorage });
  // Le jeton de connexion se renouvelle seulement quand l'app est à l'écran (conseil de Supabase).
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
  return createSupabaseApiClient(supabase);
}

/** Le client API de l'app. */
export const apiClient = createApiClient();
