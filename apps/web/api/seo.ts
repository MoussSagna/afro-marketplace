/**
 * Fonction Vercel du référencement (une seule, routée par adresse, comme le conseille Vercel).
 * - `/prestataires/:slug` (réécrit vers `/api/seo?page=prestataire&slug=…` par vercel.json) : la fiche avec
 *   son en-tête prêt pour Google et WhatsApp, voir `src/server/providerPage.ts` (SEO-3).
 *
 * Imports relatifs en `.js` : obligatoire pour Node en modules ES (le dépôt est en "type": "module").
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderProviderPage } from '../src/server/providerPage.js';

/** Adresse publique : même calcul que vite.config.ts. */
function siteUrl() {
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return process.env.SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:5173');
}

let cachedShell: string | undefined;

/**
 * La page de secours construite par Vite (`dist/app.html`, livrée avec la fonction : `includeFiles` dans
 * vercel.json). En dernier recours, on la demande au site lui-même (avec les cookies du visiteur, pour
 * passer la protection des préviews).
 */
async function loadShell(request: Request) {
  if (cachedShell) return cachedShell;
  for (const file of [
    join(process.cwd(), 'dist/app.html'),
    join(process.cwd(), 'apps/web/dist/app.html'),
  ]) {
    try {
      cachedShell = await readFile(file, 'utf8');
      return cachedShell;
    } catch {
      // Essai suivant.
    }
  }
  const response = await fetch(new URL('/app.html', request.url), {
    headers: { cookie: request.headers.get('cookie') ?? '' },
  });
  if (!response.ok) throw new Error(`app.html : ${response.status}`);
  cachedShell = await response.text();
  return cachedShell;
}

export default {
  async fetch(request: Request) {
    const params = new URL(request.url).searchParams;
    if (params.get('page') !== 'prestataire') return new Response('Introuvable', { status: 404 });
    const shell = await loadShell(request);
    const { status, html, cacheControl } = await renderProviderPage({
      slug: params.get('slug') ?? '',
      shell,
      env: {
        siteUrl: siteUrl(),
        supabaseUrl: process.env.VITE_SUPABASE_URL,
        supabaseKey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        // Les variables Vercel passent avant .env.production (qui garde les données de démo).
        usesMocks: (process.env.VITE_USE_MOCKS ?? 'true') === 'true',
      },
    });
    return new Response(html, {
      status,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': cacheControl },
    });
  },
};
