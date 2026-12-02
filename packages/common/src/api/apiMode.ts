/**
 * D'où viennent les données : des mocks MSW ou de Supabase.
 *
 * Le site lit `VITE_USE_MOCKS`, `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` ;
 * l'app lira leurs équivalents `EXPO_PUBLIC_…`. Cette fonction ne lit aucune variable
 * elle-même : chaque app lui passe les siennes, ce qui la rend facile à tester.
 */
export type ApiMode = { mode: 'mock' } | { mode: 'supabase'; url: string; publishableKey: string };

export interface ApiModeEnv {
  /** 'true' : données fictives (MSW). Toute autre valeur : Supabase. */
  useMocks?: string;
  supabaseUrl?: string;
  supabasePublishableKey?: string;
}

export function resolveApiMode(env: ApiModeEnv): ApiMode {
  if (env.useMocks === 'true') return { mode: 'mock' };

  const url = env.supabaseUrl?.trim();
  const publishableKey = env.supabasePublishableKey?.trim();
  if (!url || !publishableKey) {
    // Mieux vaut une erreur claire au démarrage qu'un site qui affiche des pages vides.
    throw new Error(
      'Mode Supabase : il manque l’URL ou la clé publique du projet Supabase ' +
        '(VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY). ' +
        'Pour utiliser les données fictives, mets VITE_USE_MOCKS=true.',
    );
  }
  return { mode: 'supabase', url, publishableKey };
}
