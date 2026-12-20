import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    // Les tests contre Supabase local ont leur propre config (vitest.supabase.config.ts).
    exclude: ['src/**/*.supabase.test.ts', '**/node_modules/**'],
  },
});
