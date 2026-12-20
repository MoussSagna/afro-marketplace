import { describe, expect, it, vi } from 'vitest';
import { renderSitemap } from './sitemap';

const env = {
  supabaseUrl: 'https://projet.supabase.co',
  supabaseKey: 'sb_publishable_test',
  usesMocks: false,
};

function fakeSupabase(tables: Record<string, unknown[]>, status = 200) {
  return vi.fn<typeof fetch>((input) => {
    const table = new URL(String(input)).pathname.split('/').at(-1)!;
    return Promise.resolve(new Response(JSON.stringify(tables[table] ?? []), { status }));
  });
}

describe('renderSitemap (SEO-4)', () => {
  it('pages fixes, catégories et fiches publiées de la base, avec leur date de mise à jour', async () => {
    const fetchFn = fakeSupabase({
      categories: [{ slug: 'traiteurs' }],
      public_providers: [{ slug: 'saveurs-de-dakar', updated_at: '2026-12-18T09:30:00+00:00' }],
    });
    const sitemap = await renderSitemap({ siteUrl: 'https://wenzee.example', env, fetchFn });

    expect(sitemap.status).toBe(200);
    expect(sitemap.cacheControl).toContain('s-maxage=3600');
    expect(sitemap.body).toContain('<loc>https://wenzee.example/faq</loc>');
    expect(sitemap.body).toContain('<loc>https://wenzee.example/categories/traiteurs</loc>');
    expect(sitemap.body).toContain(
      '<loc>https://wenzee.example/prestataires/saveurs-de-dakar</loc><lastmod>2026-12-18</lastmod>',
    );
  });

  it('lit seulement la vue publique (fiches publiées) avec la clé publique', async () => {
    const fetchFn = fakeSupabase({});
    await renderSitemap({ siteUrl: 'https://wenzee.example', env, fetchFn });
    const urls = fetchFn.mock.calls.map(([url]) => String(url));
    expect(urls).toContainEqual(
      expect.stringMatching(/\/rest\/v1\/public_providers\?select=slug,updated_at/),
    );
    expect(urls).toContainEqual(expect.stringMatching(/\/rest\/v1\/categories\?select=slug/));
    for (const [, init] of fetchFn.mock.calls) {
      expect(init?.headers).toMatchObject({ apikey: 'sb_publishable_test' });
    }
  });

  it('base injoignable : 503 (Google garde l’ancien plan et repasse)', async () => {
    const sitemap = await renderSitemap({
      siteUrl: 'https://wenzee.example',
      env,
      fetchFn: fakeSupabase({}, 500),
    });
    expect(sitemap.status).toBe(503);
    expect(sitemap.cacheControl).toBe('no-store');
  });

  it('données de démo : pas de plan servi par la fonction (le build écrit le fichier)', async () => {
    const fetchFn = fakeSupabase({});
    const sitemap = await renderSitemap({
      siteUrl: 'https://wenzee.example',
      env: { ...env, usesMocks: true },
      fetchFn,
    });
    expect(sitemap.status).toBe(404);
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
