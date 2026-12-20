import { describe, expect, it, vi } from 'vitest';
import { renderProviderPage } from './providerPage';

const shell = `<!doctype html>
<html lang="fr">
  <head>
    <title>Wenzee · Prestataires afro pour vos événements</title>
    <meta name="description" content="Générique" />
  </head>
  <body><div id="root"></div></body>
</html>`;

const env = {
  siteUrl: 'https://wenzee.example',
  supabaseUrl: 'https://projet.supabase.co/',
  supabaseKey: 'sb_publishable_test',
  usesMocks: false,
};

const row = {
  display_name: 'Saveurs de Dakar',
  slug: 'saveurs-de-dakar',
  bio: 'Cuisine sénégalaise </script> pour vos mariages et baptêmes.',
  cover_url: 'https://cdn.example/couverture.jpg',
  city: 'Montreuil',
  category_ids: ['c1'],
  price_from: 150000,
  rating_average: '4.80',
  rating_count: 12,
};

/** Un faux Supabase : répond selon la table demandée. */
function fakeSupabase(tables: Record<string, unknown[]>, status = 200) {
  return vi.fn<typeof fetch>((input) => {
    const url = String(input);
    const table = new URL(url).pathname.split('/').at(-1)!;
    return Promise.resolve(new Response(JSON.stringify(tables[table] ?? []), { status }));
  });
}

describe('renderProviderPage (SEO-3)', () => {
  it('une fiche publiée : en-tête du prestataire, couverture en aperçu, données structurées', async () => {
    const fetchFn = fakeSupabase({ public_providers: [row], categories: [{ name: 'Traiteurs' }] });
    const page = await renderProviderPage({ slug: 'saveurs-de-dakar', shell, env, fetchFn });

    expect(page.status).toBe(200);
    expect(page.cacheControl).toContain('s-maxage=300');
    expect(page.html).toContain('<title>Saveurs de Dakar, Montreuil · Wenzee</title>');
    expect(page.html).toContain(
      '<meta property="og:image" content="https://cdn.example/couverture.jpg" />',
    );
    expect(page.html).toContain(
      '<link rel="canonical" href="https://wenzee.example/prestataires/saveurs-de-dakar" />',
    );
    expect(page.html).not.toContain('Générique');
    const jsonLd = /<script type="application\/ld\+json">(.+?)<\/script>/.exec(page.html)?.[1];
    expect(JSON.parse(jsonLd!)).toMatchObject({
      '@type': 'LocalBusiness',
      name: 'Saveurs de Dakar',
      knowsAbout: ['Traiteurs'],
      aggregateRating: { ratingValue: 4.8, reviewCount: 12 },
    });
    // Un « </script> » dans la bio ne peut pas fermer la balise des données structurées.
    expect(jsonLd).not.toContain('</script>');
  });

  it('lit la vue publique avec la clé publique, par slug', async () => {
    const fetchFn = fakeSupabase({ public_providers: [{ ...row, category_ids: [] }] });
    await renderProviderPage({ slug: 'saveurs-de-dakar', shell, env, fetchFn });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(String(url)).toMatch(
      /^https:\/\/projet\.supabase\.co\/rest\/v1\/public_providers\?select=.+&slug=eq\.saveurs-de-dakar&limit=1$/,
    );
    expect(init?.headers).toMatchObject({ apikey: 'sb_publishable_test' });
  });

  it('une fiche inconnue ou non publiée : vrai 404, « noindex »', async () => {
    const page = await renderProviderPage({
      slug: 'personne',
      shell,
      env,
      fetchFn: fakeSupabase({ public_providers: [] }),
    });
    expect(page.status).toBe(404);
    expect(page.html).toContain('<meta name="robots" content="noindex, follow" />');
    expect(page.html).not.toContain('rel="canonical"');
  });

  it('une adresse qui n’a pas la forme d’un slug : 404 sans interroger la base', async () => {
    const fetchFn = fakeSupabase({});
    const page = await renderProviderPage({ slug: 'a&slug=eq.x', shell, env, fetchFn });
    expect(page.status).toBe(404);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('Supabase injoignable : la fiche s’ouvre quand même, page générique, sans cache', async () => {
    const page = await renderProviderPage({
      slug: 'saveurs-de-dakar',
      shell,
      env,
      fetchFn: fakeSupabase({}, 500),
    });
    expect(page).toEqual({ status: 200, html: shell, cacheControl: 'no-store' });
  });

  it('données de démo ou base non configurée : page générique, sans appel', async () => {
    const fetchFn = fakeSupabase({});
    for (const demoEnv of [
      { ...env, usesMocks: true },
      { ...env, supabaseUrl: undefined },
    ]) {
      const page = await renderProviderPage({
        slug: 'saveurs-de-dakar',
        shell,
        env: demoEnv,
        fetchFn,
      });
      expect(page.status).toBe(200);
      expect(page.html).toBe(shell);
    }
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
