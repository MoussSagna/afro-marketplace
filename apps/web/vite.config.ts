import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type * as CommonMocks from '@afro/common/mocks';
import { runnerImport, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { demoAccountsVisibleAtBuild } from './src/lib/demoAccountsBuild.ts';
import packageJson from './package.json' with { type: 'json' };
import { buildRobotsTxt, buildSitemap, prerenderPlan, renderPageHtml } from './src/lib/seo.ts';

// Comptes de démo : jamais en production (voir src/lib/demoAccountsBuild.ts). La valeur calculée
// écrase toute VITE_SHOW_DEMO_ACCOUNTS posée à la main (Vercel, fichier .env).
process.env.VITE_SHOW_DEMO_ACCOUNTS = String(demoAccountsVisibleAtBuild(process.env));

// Adresse publique du site : SITE_URL, sinon le domaine de production Vercel (même sur une préview, pour
// que les liens « officiels » pointent vers la prod). Lue par l'app (VITE_SITE_URL) et par index.html.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:5173');
process.env.VITE_SITE_URL = siteUrl;

// Version du site (package.json), notée sur chaque erreur envoyée au suivi des erreurs.
process.env.VITE_APP_VERSION = packageJson.version;

/**
 * SEO : génère sitemap.xml et robots.txt au build.
 * - L'adresse du site vient de SITE_URL, sinon de Vercel (domaine de production).
 * - Seule la production est indexable : une préview Vercel répond « Disallow: / ».
 * - Au MVP mocké, le plan du site est tiré du seed ; au lot 10, il viendra de Supabase.
 */
function seoFiles(): Plugin {
  const allowIndexing = process.env.VERCEL_ENV === 'production';
  // Mocks ou vraie base : lu dans l'environnement du build (fichiers .env et variables Vercel).
  let usesMocks = true;
  return {
    name: 'wenzee-seo-files',
    apply: 'build',
    configResolved(config) {
      usesMocks = config.env.VITE_USE_MOCKS === 'true';
    },
    async generateBundle() {
      // Le paquet commun est en TypeScript : Vite le charge pour nous (runnerImport).
      const { module } = await runnerImport<typeof CommonMocks>('@afro/common/mocks');
      // Données de démo : le plan du site est tiré du jeu de démo. Sur Supabase, pas de fichier : Vercel
      // envoie /sitemap.xml à la fonction api/seo.ts, qui lit les fiches publiées dans la base (SEO-4).
      if (usesMocks) {
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: buildSitemap(siteUrl, module.buildSeed(new Date())),
        });
      }
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: buildRobotsTxt(siteUrl, { allowIndexing }),
      });
    },
    // SEO-2 : une fois index.html écrit, une copie par page publique fixe et par catégorie, avec son
    // propre en-tête (titre, description, aperçu de partage), lisible sans JavaScript. Voir prerenderPlan.
    async writeBundle({ dir }) {
      if (!dir) return;
      const shell = await readFile(join(dir, 'index.html'), 'utf8');
      const { module } = await runnerImport<typeof CommonMocks>('@afro/common/mocks');
      const { categories } = module.buildSeed(new Date());
      for (const { file, head } of prerenderPlan(siteUrl, categories)) {
        const target = join(dir, file);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, renderPageHtml(shell, head));
      }
    },
  };
}

/**
 * Rapports d'erreur lisibles : envoie à Sentry les « source maps », qui relient le code compressé au code
 * d'origine. Seulement si SENTRY_AUTH_TOKEN existe (secret posé sur Vercel, Production) ; sinon le build ne
 * change pas. Les fichiers .map ne restent jamais dans dist : les visiteurs ne peuvent pas les télécharger.
 */
function sentrySourceMaps() {
  const authToken = process.env.SENTRY_AUTH_TOKEN?.trim();
  if (!authToken) return [];
  return sentryVitePlugin({
    org: 'mouss-rg',
    project: 'wenzee-web',
    authToken,
    telemetry: false,
    // Le même nom que dans src/lib/errorMonitoring.ts.
    release: { name: `wenzee-web@${packageJson.version}`, inject: false, setCommits: false },
    sourcemaps: { delete: true },
    // Sentry en panne ou jeton expiré : on prévient, mais le site est mis en ligne quand même.
    errorHandler: (error) => console.warn(`Source maps non envoyées à Sentry : ${error.message}`),
  });
}

export default defineConfig({
  // Sentry en dernier : il doit voir le code final.
  plugins: [react(), tailwindcss(), seoFiles(), sentrySourceMaps()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    // Un test peut enchaîner plusieurs attentes de 5 s (voir src/test/setup.ts).
    testTimeout: 20000,
    // Le beforeAll de src/test/setup.ts charge toutes les pages (preloadRoutes.ts) : plus long sur la CI.
    hookTimeout: 60000,
    // Les fichiers de test réutilisent les mêmes workers et modules au lieu d'en démarrer un par
    // fichier : la suite passe d'environ 110 s à 40 s. En échange, chaque test doit tout remettre en
    // place après lui : c'est le rôle du afterEach de src/test/setup.ts (stores, faux serveur, toasts,
    // variables VITE_…). Pas de `vi.mock` dans un fichier de test : un module déjà chargé par un autre
    // fichier ne serait pas remplacé (voir `pageExit` dans src/lib/leavePage.ts).
    isolate: false,
  },
});
