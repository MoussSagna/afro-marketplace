import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ApiError, type ApiClient } from '../ApiClient';
import { withNotImplemented } from './withNotImplemented';

export interface SupabaseConfig {
  /** Ex. http://127.0.0.1:54321 en local, https://xxxx.supabase.co pour un vrai projet. */
  url: string;
  /** La clé PUBLIQUE (« publishable » / anon). Jamais la clé secrète dans le site ou l'app. */
  publishableKey: string;
}

/** Le client Supabase brut (supabase-js), partagé par toutes les opérations. */
export function createSupabase({ url, publishableKey }: SupabaseConfig): SupabaseClient {
  return createClient(url, publishableKey);
}

/**
 * L'implémentation Supabase de l'ApiClient.
 *
 * S1 (socle) : aucune opération n'est encore branchée, toutes rejettent avec
 * « not_implemented ». Chaque PR suivante ajoute un domaine ici, par exemple
 * `...authApi(supabase)` en S2. Les écrans, eux, ne changent pas.
 */
export function createSupabaseApiClient(supabase: SupabaseClient): ApiClient {
  void supabase; // utilisé dès S2 par les domaines branchés
  return withNotImplemented({});
}

/**
 * Vérifie que le site ou l'app parle bien à la base (fonction SQL `ping`, migration du socle).
 * Rejette avec une ApiError 503 sinon.
 */
export async function pingSupabase(supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase.rpc('ping');
  if (error || data !== 'pong') {
    throw new ApiError(
      503,
      `Supabase ne répond pas : ${error?.message ?? 'réponse inattendue'}`,
      'supabase_unreachable',
    );
  }
}
