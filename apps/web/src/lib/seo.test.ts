import { describe, expect, it } from 'vitest';
import {
  buildPageHead,
  buildProviderJsonLd,
  buildRobotsTxt,
  buildSitemap,
  isIndexablePath,
  prerenderPlan,
  renderPageHtml,
  sitemapInputAtBuild,
} from './seo';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATIC_PAGE_META } from './pageMeta';

describe('buildSitemap', () => {
  const xml = buildSitemap('https://wenzee.example/', {
    categories: [{ slug: 'traiteurs' }],
    providers: [
      { slug: 'saveurs-de-dakar', status: 'published', updatedAt: '2026-11-02T10:00:00.000Z' },
      { slug: 'brouillon', status: 'draft', updatedAt: '2026-11-02T10:00:00.000Z' },
    ],
  });

  it('liste les pages fixes, les catégories et les profils publiés seulement', () => {
    expect(xml).toContain('<loc>https://wenzee.example/</loc>');
    expect(xml).toContain('<loc>https://wenzee.example/faq</loc>');
    expect(xml).toContain('<loc>https://wenzee.example/categories/traiteurs</loc>');
    expect(xml).toContain(
      '<loc>https://wenzee.example/prestataires/saveurs-de-dakar</loc><lastmod>2026-11-02</lastmod>',
    );
    expect(xml).not.toContain('brouillon');
  });

  it('n’inclut jamais les espaces privés', () => {
    expect(xml).not.toMatch(/\/(espace|pro|admin)\//);
  });

  it('échappe les caractères spéciaux XML', () => {
    const escaped = buildSitemap('https://a.example', {
      categories: [{ slug: 'a&b' }],
      providers: [],
    });
    expect(escaped).toContain('/categories/a&amp;b');
  });
});

describe('sitemapInputAtBuild', () => {
  const seed = {
    categories: [{ slug: 'traiteurs' }],
    providers: [
      { slug: 'saveurs-de-dakar', status: 'published', updatedAt: '2026-12-01T10:00:00Z' },
    ],
  };

  it('garde tout le jeu de démo avec les mocks', () => {
    expect(sitemapInputAtBuild(seed, { usesMocks: true })).toEqual(seed);
  });

  it('sur la vraie base, retire les prestataires de démo mais garde les catégories', () => {
    expect(sitemapInputAtBuild(seed, { usesMocks: false })).toEqual({
      categories: [{ slug: 'traiteurs' }],
      providers: [],
    });
  });
});

describe('buildRobotsTxt', () => {
  it('ferme tout le site hors production (préviews)', () => {
    expect(buildRobotsTxt('https://x.example', { allowIndexing: false })).toBe(
      'User-agent: *\nDisallow: /\n',
    );
  });

  it('en production : espaces privés exclus et plan du site indiqué', () => {
    const robots = buildRobotsTxt('https://x.example/', { allowIndexing: true });
    expect(robots).toContain('Disallow: /espace/');
    expect(robots).toContain('Disallow: /admin/');
    expect(robots).toContain('Disallow: /evenements');
    expect(robots).toContain('Disallow: /favoris');
    expect(robots).toContain('Sitemap: https://x.example/sitemap.xml');
  });
});

describe('buildProviderJsonLd', () => {
  const base = {
    displayName: 'Saveurs de Dakar',
    slug: 'saveurs-de-dakar',
    bio: 'Cuisine sénégalaise',
    city: 'Montreuil',
    categoryNames: ['Traiteurs'],
    ratingCount: 0,
  };

  it('convertit le prix en euros et ajoute la note seulement s’il y a des avis', () => {
    const noReviews = buildProviderJsonLd('https://t.example', { ...base, priceFrom: 2500 });
    expect(noReviews).toMatchObject({
      '@type': 'LocalBusiness',
      url: 'https://t.example/prestataires/saveurs-de-dakar',
      priceRange: 'À partir de 25 €',
      address: { addressLocality: 'Montreuil' },
    });
    expect(noReviews).not.toHaveProperty('aggregateRating');

    const rated = buildProviderJsonLd('https://t.example', {
      ...base,
      ratingAverage: 4.8,
      ratingCount: 12,
    });
    expect(rated.aggregateRating).toMatchObject({ ratingValue: 4.8, reviewCount: 12 });
    expect(rated).not.toHaveProperty('priceRange');
  });
});

describe('isIndexablePath', () => {
  it.each(['/', '/recherche', '/categories/traiteurs', '/prestataires/saveurs-de-dakar', '/faq'])(
    '%s peut aller dans Google',
    (path) => expect(isIndexablePath(path)).toBe(true),
  );

  it.each([
    '/pro',
    '/pro/agenda',
    '/espace/compte',
    '/admin',
    '/evenements/42',
    '/favoris',
    '/connexion',
    '/inscription',
    '/offres',
    '/contact',
  ])('%s reste hors de Google', (path) => expect(isIndexablePath(path)).toBe(false));

  it('ne confond pas un préfixe avec un mot plus long', () => {
    expect(isIndexablePath('/professionnels')).toBe(true);
    expect(isIndexablePath('/contacts-utiles')).toBe(true);
  });
});

describe('buildPageHead', () => {
  const meta = (head: ReturnType<typeof buildPageHead>, key: string) =>
    head.meta.find((m) => m.key === key)?.content;

  it('donne le titre, la description, l’adresse officielle et l’aperçu de partage', () => {
    const head = buildPageHead({
      siteUrl: 'https://wenzee.example/',
      path: '/categories/traiteurs',
      title: 'Traiteurs afro en Île-de-France',
      description: 'Les meilleurs traiteurs',
    });
    expect(head.title).toBe('Traiteurs afro en Île-de-France · Wenzee');
    expect(head.canonical).toBe('https://wenzee.example/categories/traiteurs');
    expect(meta(head, 'description')).toBe('Les meilleurs traiteurs');
    expect(meta(head, 'robots')).toBe('index, follow');
    expect(meta(head, 'og:title')).toBe('Traiteurs afro en Île-de-France · Wenzee');
    expect(meta(head, 'og:url')).toBe('https://wenzee.example/categories/traiteurs');
    expect(meta(head, 'og:locale')).toBe('fr_FR');
    expect(meta(head, 'twitter:card')).toBe('summary_large_image');
  });

  it('Open Graph passe par « property », les autres balises par « name »', () => {
    const head = buildPageHead({ siteUrl: 'https://a.example', path: '/', title: 'Accueil' });
    for (const tag of head.meta) {
      expect(tag.attribute).toBe(tag.key.startsWith('og:') ? 'property' : 'name');
    }
  });

  it('image par défaut, ou celle de la page, toujours en adresse complète', () => {
    const base = { siteUrl: 'https://a.example', path: '/', title: 'Accueil' };
    expect(meta(buildPageHead(base), 'og:image')).toBe('https://a.example/og-wenzee.jpg');
    expect(meta(buildPageHead({ ...base, image: '/images/x.webp' }), 'og:image')).toBe(
      'https://a.example/images/x.webp',
    );
    expect(
      meta(buildPageHead({ ...base, image: 'https://cdn.example/c.jpg' }), 'twitter:image'),
    ).toBe('https://cdn.example/c.jpg');
  });

  it('description par défaut si la page n’en donne pas', () => {
    const head = buildPageHead({ siteUrl: 'https://a.example', path: '/', title: 'Accueil' });
    expect(meta(head, 'description')).toMatch(/prestataires afro/);
  });

  it('espace privé ou page forcée : « noindex » et pas d’adresse officielle', () => {
    const privateHead = buildPageHead({
      siteUrl: 'https://a.example',
      path: '/pro/agenda',
      title: 'Agenda',
    });
    expect(meta(privateHead, 'robots')).toBe('noindex, follow');
    expect(privateHead.canonical).toBeUndefined();
    const forced = buildPageHead({
      siteUrl: 'https://a.example',
      path: '/nimporte-quoi',
      title: 'Page introuvable',
      noindex: true,
    });
    expect(meta(forced, 'robots')).toBe('noindex, follow');
  });
});

describe('renderPageHtml', () => {
  const shell = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="description"
      content="Description générique"
    />
    <title>Wenzee · Accueil</title>
    <!-- Aperçu de partage par défaut (WhatsApp, Instagram…) : chaque page le remplace par le sien. -->
    <meta property="og:title" content="Générique" />
    <meta property="og:image:width" content="1200" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="module" src="/assets/index.js"></script>
  </head>
  <body><div id="root"></div></body>
</html>`;
  const head = buildPageHead({
    siteUrl: 'https://wenzee.example',
    path: '/faq',
    title: 'Questions « fréquentes » & co',
    description: 'Les réponses',
  });
  const html = renderPageHtml(shell, head);

  it('remplace le titre, la description et l’aperçu génériques par ceux de la page', () => {
    expect(html).toContain('<title>Questions « fréquentes » &amp; co · Wenzee</title>');
    expect(html).toContain('<meta name="description" content="Les réponses" />');
    expect(html).toContain('<link rel="canonical" href="https://wenzee.example/faq" />');
    expect(html).not.toContain('Générique');
    expect(html).not.toContain('Description générique');
    expect(html).not.toContain('Aperçu de partage par défaut');
    // Une seule fois chaque balise, même celles que la page de base avait déjà.
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/name="twitter:card"/g)).toHaveLength(1);
    expect(html.match(/property="og:image:width"/g)).toHaveLength(1);
  });

  it('garde le reste de la page (encodage, script de l’application, racine React)', () => {
    expect(html).toContain('<meta charset="UTF-8" />');
    expect(html).toContain('<script type="module" src="/assets/index.js"></script>');
    expect(html).toContain('<div id="root"></div>');
    expect(html.indexOf('<title>')).toBeLessThan(html.indexOf('</head>'));
  });
});

describe('prerenderPlan', () => {
  const plan = prerenderPlan('https://wenzee.example', [{ slug: 'traiteurs', name: 'Traiteurs' }]);
  const byFile = (file: string) => plan.find((p) => p.file === file)?.head;

  it('une page par page fixe (l’accueil dans index.html) et par catégorie', () => {
    expect(byFile('index.html')?.canonical).toBe('https://wenzee.example/');
    expect(byFile('faq.html')?.title).toBe('Questions fréquentes · Wenzee');
    expect(byFile('categories/traiteurs.html')?.title).toBe(
      'Traiteurs afro en Île-de-France · Wenzee',
    );
    expect(byFile('categories/traiteurs.html')?.canonical).toBe(
      'https://wenzee.example/categories/traiteurs',
    );
  });

  it('la page de secours et la 404 n’ont pas d’adresse officielle ; la 404 est « noindex »', () => {
    for (const file of ['app.html', '404.html']) {
      expect(byFile(file)?.canonical).toBeUndefined();
      expect(byFile(file)?.meta.some((m) => m.key === 'og:url')).toBe(false);
    }
    expect(byFile('404.html')?.meta.find((m) => m.key === 'robots')?.content).toBe(
      'noindex, follow',
    );
  });

  it('vercel.json envoie chaque page fixe vers son fichier pré-généré', () => {
    const vercel = JSON.parse(readFileSync(join(process.cwd(), 'vercel.json'), 'utf8')) as {
      rewrites: { source: string; destination: string }[];
      functions?: Record<string, { includeFiles?: string }>;
    };
    const pagesRule = vercel.rewrites.find((r) => r.destination === '/:page.html');
    const listed = pagesRule?.source.match(/\(([^)]+)\)/)?.[1]?.split('|') ?? [];
    const expected = Object.keys(STATIC_PAGE_META)
      .filter((path) => path !== '/')
      .map((path) => path.slice(1));
    expect(listed.sort()).toEqual(expected.sort());
    // Les fiches passent par la fonction Vercel (SEO-3), livrée avec la page de secours.
    expect(vercel.rewrites).toContainEqual({
      source: '/prestataires/:slug',
      destination: '/api/seo?page=prestataire&slug=:slug',
    });
    expect(vercel.functions?.['api/seo.ts']?.includeFiles).toBe('dist/app.html');
    // La page de secours (toutes les autres adresses) vient en dernier.
    expect(vercel.rewrites.at(-1)).toEqual({ source: '/(.*)', destination: '/app.html' });
  });
});
