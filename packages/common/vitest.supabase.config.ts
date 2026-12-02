import { defineConfig } from 'vitest/config';

/** Tests contre le Supabase local (Docker) : `pnpm test:supabase` à la racine. */
export default defineConfig({
  test: {
    include: ['src/**/*.supabase.test.ts'],
    provide: {
      supabase: {
        url: process.env.SUPABASE_URL,
        publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
      },
    },
  },
});
