import { defineConfig, devices } from '@playwright/test';

const PORT = 4174;

/**
 * Tests de bout en bout contre Supabase LOCAL (S11) : le site construit en mode Supabase,
 * avec la vraie base (`pnpm db:start`). Lancer depuis la racine : `pnpm test:e2e:supabase`
 * (le script donne l'adresse et la clé PUBLIQUE du Supabase local, et la boîte mail Mailpit).
 */
export default defineConfig({
  testDir: './e2e-supabase',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Les parcours partagent la même base : un seul à la fois.
  workers: 1,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Un dossier de build à part : les tests sur les mocks utilisent dist/.
    command: `vite build --mode supabase --outDir dist-supabase && vite preview --port ${PORT} --strictPort --outDir dist-supabase`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      VITE_USE_MOCKS: 'false',
      VITE_SUPABASE_URL: process.env.SUPABASE_URL ?? '',
      VITE_SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY ?? '',
    },
  },
});
