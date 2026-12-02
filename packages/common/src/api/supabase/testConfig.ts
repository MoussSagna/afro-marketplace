import { inject } from 'vitest';
import type { SupabaseConfig } from './createSupabaseApiClient';

declare module 'vitest' {
  export interface ProvidedContext {
    supabase: Partial<SupabaseConfig>;
  }
}

/**
 * L'adresse et la clé du Supabase local, pour les tests `*.supabase.test.ts`.
 * `vitest.supabase.config.ts` les lit dans les variables SUPABASE_URL et
 * SUPABASE_PUBLISHABLE_KEY, que `pnpm test:supabase` remplit depuis `supabase status`.
 */
export function supabaseTestConfig(): SupabaseConfig {
  const { url, publishableKey } = inject('supabase');
  if (!url || !publishableKey) {
    throw new Error(
      'SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY manquent : lance les tests avec `pnpm test:supabase` ' +
        '(Supabase local démarré par `pnpm db:start`).',
    );
  }
  return { url, publishableKey };
}
