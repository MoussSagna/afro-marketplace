import { loadConfigFromFile, loadEnv } from 'vite';
import { describe, expect, it } from 'vitest';

/**
 * Le site en ligne (Vercel) est construit en mode « production ».
 * Tant que le back-end n'existe pas, il doit embarquer les données fictives (MSW),
 * sinon les pages s'affichent vides.
 * `loadEnv` lit les fichiers .env exactement comme Vite le fait pendant `vite build`.
 */
const appDir = decodeURIComponent(
  import.meta.url.replace('file://', '').replace(/src\/lib\/[^/]+$/, ''),
);

describe('variables du build de production', () => {
  it('active les données fictives tant que le back-end n’existe pas', () => {
    const env = loadEnv('production', appDir, 'VITE_');
    expect(env.VITE_USE_MOCKS).toBe('true');
  });
});

/**
 * Garde-fou (demande de Mouss, 11/12/2026) : les comptes de démo ne doivent jamais partir en
 * production lors d'une fusion. On charge vraiment vite.config.ts avec `VERCEL_ENV=production`
 * (ce que Vercel fait pour la branche main) et on vérifie la variable qu'il donne au site.
 */
describe('comptes de démo dans le build Vercel', () => {
  async function buildEnvFor(vercelEnv: string, showDemoAccounts?: string) {
    const saved = { ...process.env };
    process.env.VERCEL_ENV = vercelEnv;
    if (showDemoAccounts === undefined) delete process.env.VITE_SHOW_DEMO_ACCOUNTS;
    else process.env.VITE_SHOW_DEMO_ACCOUNTS = showDemoAccounts;
    try {
      // Comme `vite build` : Vite lit et exécute vite.config.ts lui-même.
      await loadConfigFromFile({ command: 'build', mode: 'production' }, undefined, appDir);
      return process.env.VITE_SHOW_DEMO_ACCOUNTS;
    } finally {
      process.env = saved;
    }
  }

  it('production : cachés, même si quelqu’un pose VITE_SHOW_DEMO_ACCOUNTS=true sur Vercel', async () => {
    expect(await buildEnvFor('production')).toBe('false');
    expect(await buildEnvFor('production', 'true')).toBe('false');
  });

  it('préview (branche dev) : visibles', async () => {
    expect(await buildEnvFor('preview')).toBe('true');
  });
});
