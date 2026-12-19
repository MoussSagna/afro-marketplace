import { defineConfig } from 'vitest/config';

/** Tests contre le Supabase local (Docker) : `pnpm test:supabase` à la racine. */
export default defineConfig({
  test: {
    include: ['src/**/*.supabase.test.ts'],
    fileParallelism: false,
    provide: {
      supabase: {
        url: process.env.SUPABASE_URL,
        secretKey: process.env.SUPABASE_SECRET_KEY,
      },
    },
  },
});
