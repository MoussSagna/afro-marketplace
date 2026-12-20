import { describe, expect, it } from 'vitest';
import {
  buildPageHead,
  buildProviderJsonLd,
  buildRobotsTxt,
  buildSitemap,
  isIndexablePath,
  sitemapInputAtBuild,
} from './seo';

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
