/**
 * Lecture de Supabase depuis la fonction Vercel du référencement (`api/seo.ts`), par l'API REST et la clé
 * PUBLIQUE : seules les vues et tables ouvertes à tous (`public_providers`, `categories`) sont lisibles.
 * Pas de client Supabase : un simple `fetch`, plus léger et sans dépendance pour la fonction.
 */
export interface SupabaseEnv {
  /** Projet Supabase (URL et clé PUBLIQUE). Absent, ou site en données de démo : rien n'est lu. */
  supabaseUrl?: string;
  supabaseKey?: string;
  usesMocks: boolean;
}

/** Le site lit-il une vraie base ? (Sinon, données de démo dans le navigateur.) */
export function hasSupabase(
  env: SupabaseEnv,
): env is SupabaseEnv & { supabaseUrl: string; supabaseKey: string } {
  return !env.usesMocks && Boolean(env.supabaseUrl) && Boolean(env.supabaseKey);
}

export async function fetchRows<T>(fetchFn: typeof fetch, env: SupabaseEnv, query: string) {
  const response = await fetchFn(`${env.supabaseUrl!.replace(/\/+$/, '')}/rest/v1/${query}`, {
    headers: { apikey: env.supabaseKey!, accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Supabase ${response.status}`);
  return (await response.json()) as T[];
}
