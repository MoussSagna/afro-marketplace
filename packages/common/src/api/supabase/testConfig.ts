import { inject } from 'vitest';
import type { SupabaseConfig } from './createSupabaseApiClient';

/** Ce que `vitest.supabase.config.ts` transmet aux tests (lu dans `supabase status`). */
interface SupabaseTestEnv extends Partial<SupabaseConfig> {
  secretKey?: string;
  mailpitUrl?: string;
}

declare module 'vitest' {
  export interface ProvidedContext {
    supabase: SupabaseTestEnv;
  }
}

/**
 * L'adresse et les clés du Supabase LOCAL, pour les tests `*.supabase.test.ts`.
 * `pnpm test:supabase` les lit dans `supabase status` (scripts/with-supabase-env.mjs).
 */
export function supabaseTestEnv(): Required<SupabaseTestEnv> {
  const env = inject('supabase');
  if (!env.url || !env.publishableKey || !env.secretKey || !env.mailpitUrl) {
    throw new Error(
      'Variables SUPABASE_… manquantes : lance les tests avec `pnpm test:supabase` ' +
        '(Supabase local démarré par `pnpm db:start`).',
    );
  }
  return env as Required<SupabaseTestEnv>;
}

export function supabaseTestConfig(): SupabaseConfig {
  const { url, publishableKey } = supabaseTestEnv();
  return { url, publishableKey };
}
