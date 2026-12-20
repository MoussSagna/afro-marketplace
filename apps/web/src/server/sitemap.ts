/**
 * SEO-4 : le plan du site (`/sitemap.xml`) tiré de la base, servi par la fonction Vercel `api/seo.ts`.
 * Pages fixes, catégories et fiches publiées (avec leur date de mise à jour) : une nouvelle fiche y entre
 * sans attendre une mise en ligne du site.
 */
import { buildSitemap } from '../lib/seo.js';
import { fetchRows, hasSupabase, type SupabaseEnv } from './supabaseRest.js';

export interface SitemapResult {
  status: number;
  body: string;
  cacheControl: string;
}

export async function renderSitemap({
  siteUrl,
  env,
  fetchFn = fetch,
}: {
  siteUrl: string;
  env: SupabaseEnv;
  fetchFn?: typeof fetch;
}): Promise<SitemapResult> {
  // Données de démo : le build écrit lui-même sitemap.xml, la fonction n'est jamais appelée.
  if (!hasSupabase(env)) {
    return { status: 404, body: 'Plan du site indisponible', cacheControl: 'no-store' };
  }
  try {
    const [categories, providers] = await Promise.all([
      fetchRows<{ slug: string }>(fetchFn, env, 'categories?select=slug&order=position'),
      // La vue publique ne contient que les fiches publiées.
      fetchRows<{ slug: string; updated_at: string }>(
        fetchFn,
        env,
        'public_providers?select=slug,updated_at&order=updated_at.desc',
      ),
    ]);
    const body = buildSitemap(siteUrl, {
      categories,
      providers: providers.map((p) => ({
        slug: p.slug,
        status: 'published',
        updatedAt: new Date(p.updated_at).toISOString(),
      })),
    });
    // Une heure en cache sur le réseau de Vercel : Google le relit rarement plus souvent.
    return {
      status: 200,
      body,
      cacheControl: 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    };
  } catch {
    // « Réessayez plus tard » : Google garde l'ancien plan et repasse.
    return {
      status: 503,
      body: 'Plan du site momentanément indisponible',
      cacheControl: 'no-store',
    };
  }
}
