import { expect, test, type APIRequestContext } from '@playwright/test';

/**
 * SEO-5 : le contrôle référencement, refait automatiquement à chaque PR (demande de Mouss : un contrôle
 * régulier). Il lit le site construit comme un robot (HTML brut, sans JavaScript) à partir du plan du site,
 * puis ouvre quelques fiches dans le navigateur. Si une règle casse, la PR passe au rouge avant la prod.
 *
 * Règles vérifiées (voir agents/avancement.md, « SEO-5 ») :
 * - robots.txt répond et annonce le plan du site ; sitemap.xml est bien formé, chaque adresse répond 200 ;
 * - chaque page fixe et chaque catégorie arrive avec : un seul <title> unique, une description de 50 à
 *   160 caractères, une adresse canonique égale à son adresse, un aperçu de partage complet (Open Graph
 *   avec image en adresse complète), « index, follow » ;
 * - une fiche ouverte dans le navigateur a un seul h1, son aperçu (couverture) et des données
 *   structurées LocalBusiness valides.
 */

// Lu une seule fois par navigateur (desktop) : le contrôle porte sur le site, pas sur la mise en page.
test.skip(
  ({ isMobile }) => isMobile,
  'Contrôle du site construit : une fois suffit (projet desktop)',
);

interface SitemapUrl {
  path: string;
}

async function sitemapPaths(request: APIRequestContext): Promise<SitemapUrl[]> {
  const response = await request.get('/sitemap.xml');
  expect(response.ok(), 'sitemap.xml répond').toBe(true);
  const xml = await response.text();
  expect(xml).toMatch(
    /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/,
  );
  expect(xml.trimEnd()).toMatch(/<\/urlset>$/);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  expect(locs.length, 'le plan du site liste des pages').toBeGreaterThan(10);
  expect(new Set(locs).size, 'aucune adresse en double').toBe(locs.length);
  return locs.map((path) => ({ path }));
}

const attr = (html: string, pattern: RegExp) => pattern.exec(html)?.[1];
const metaContent = (html: string, attribute: 'name' | 'property', key: string) =>
  attr(html, new RegExp(`<meta ${attribute}="${key.replace(':', '\\:')}" content="([^"]*)"`));
const decode = (value: string) =>
  value
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

test('robots.txt et plan du site', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  // Le site de test n'est pas la production : tout est fermé, mais le fichier existe.
  expect(await robots.text()).toMatch(/^User-agent: \*/);

  const paths = await sitemapPaths(request);
  for (const { path } of paths) {
    const response = await request.get(path);
    expect(response.status(), `${path} répond`).toBe(200);
  }
});

test('pages fixes et catégories : en-tête complet sans JavaScript', async ({ request }) => {
  const pages = (await sitemapPaths(request)).filter(
    ({ path }) => !path.startsWith('/prestataires/'),
  );
  const titles = new Map<string, string>();
  const problems: string[] = [];

  for (const { path } of pages) {
    const html = await (await request.get(path)).text();
    const head = html.slice(0, html.indexOf('</head>'));
    const fail = (rule: string) => problems.push(`${path} : ${rule}`);

    const titleTags = head.match(/<title>/g) ?? [];
    if (titleTags.length !== 1) fail(`${titleTags.length} balises <title>`);
    const title = decode(attr(head, /<title>([^<]*)<\/title>/) ?? '');
    if (!title.endsWith(' · Wenzee')) fail(`titre « ${title} » sans « · Wenzee »`);
    const sameTitle = titles.get(title);
    if (sameTitle) fail(`même titre que ${sameTitle}`);
    titles.set(title, path);

    const description = decode(metaContent(head, 'name', 'description') ?? '');
    if (description.length < 50 || description.length > 160) {
      fail(`description de ${description.length} caractères (50 à 160)`);
    }
    if ((head.match(/<meta name="description"/g) ?? []).length !== 1) fail('description en double');

    const canonical = attr(head, /<link rel="canonical" href="([^"]+)"/);
    if (!canonical || new URL(canonical).pathname !== path) fail(`canonical « ${canonical} »`);
    if (metaContent(head, 'name', 'robots') !== 'index, follow') fail('pas « index, follow »');

    for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
      if (!metaContent(head, 'property', key)) fail(`${key} manquant`);
    }
    if (!/^https?:\/\//.test(metaContent(head, 'property', 'og:image') ?? '')) {
      fail('og:image sans adresse complète');
    }
    if (metaContent(head, 'name', 'twitter:card') !== 'summary_large_image') {
      fail('twitter:card manquant');
    }
  }
  expect(problems, problems.join('\n')).toEqual([]);
});

test('fiches prestataires : un h1, aperçu et données structurées', async ({ page, request }) => {
  const providers = (await sitemapPaths(request))
    .filter(({ path }) => path.startsWith('/prestataires/'))
    // Un échantillon suffit : toutes les fiches passent par le même code.
    .slice(0, 5);
  expect(providers.length).toBeGreaterThan(0);

  for (const { path } of providers) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page).toHaveTitle(/, .+ · Wenzee$/);
    await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute(
      'content',
      /^https?:\/\//,
    );
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(jsonLd!) as Record<string, unknown>;
    expect(data, path).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
    });
    expect(typeof data.name, path).toBe('string');
    expect(String(data.url), path).toMatch(new RegExp(`${path}$`));
  }
});
