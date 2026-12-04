import { defineConfig } from 'vitest/config';

/** Tests contre le Supabase local (Docker) : `pnpm test:supabase` à la racine. */
export default defineConfig({
  test: {
    include: ['src/**/*.supabase.test.ts'],
    // Tous les fichiers partagent la même base : on les lance l'un après l'autre.
    fileParallelism: false,
    // Attend que Supabase local ait chargé nos modèles d'emails (code à 6 chiffres) : voir vitest.supabase.setup.ts.
    globalSetup: ['./vitest.supabase.setup.ts'],
    // Les emails (codes) mettent un peu de temps à arriver dans la boîte locale.
    testTimeout: 20_000,
    provide: {
      supabase: {
        url: process.env.SUPABASE_URL,
        publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
        secretKey: process.env.SUPABASE_SECRET_KEY,
        mailpitUrl: process.env.SUPABASE_MAILPIT_URL,
      },
    },
  },
});
