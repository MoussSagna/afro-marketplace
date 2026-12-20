/**
 * SEO : le plan du site (sitemap.xml), le robots.txt et les données structurées (JSON-LD).
 * Fonctions pures : testées en unitaire, appelées par le plugin Vite (`vite-plugins/seo.ts`)
 * au moment du build et par la page profil prestataire.
 */

/** Les pages publiques fixes, toujours dans le plan du site. */
const STATIC_PATHS = [
  '/',
  '/recherche',
  '/comment-ca-marche',
  '/devenir-prestataire',
  '/faq',
  '/cgu',
  '/mentions-legales',
  '/confidentialite',
] as const;

/** Les espaces privés : fermés aux robots (robots.txt) et marqués « noindex ». */
const PRIVATE_PATHS = [
  '/espace/',
  '/pro/',
  '/admin/',
  '/evenements',
  '/favoris',
  '/connexion',
  '/deconnexion',
] as const;

/**
 * Pages publiques mais sans intérêt dans Google : on les marque « noindex » (le robot peut les lire, mais ne
 * les affiche pas). Formulaires de compte et rubriques « bientôt disponible ».
 */
const NOINDEX_PATHS = ['/inscription', '/mot-de-passe-oublie', '/offres', '/contact'] as const;

interface SitemapInput {
  categories: { slug: string }[];
  /** Seuls les profils publiés sont dans le plan du site. */
  providers: { slug: string; status: string; updatedAt: string }[];
}

/**
 * Ce que le build met dans le plan du site. Avec les mocks, tout le jeu de démo. Sur Supabase (vraie
 * base), les prestataires de démo n'existent pas : seulement les catégories (données de référence,
 * les mêmes dans toutes les bases). Les vrais profils y entreront quand le plan sera tiré de la base.
 */
export function sitemapInputAtBuild(seed: SitemapInput, { usesMocks }: { usesMocks: boolean }) {
  return usesMocks ? seed : { categories: seed.categories, providers: [] };
}

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const trimSlash = (url: string) => url.replace(/\/+$/, '');

export function buildSitemap(siteUrl: string, { categories, providers }: SitemapInput): string {
  const base = trimSlash(siteUrl);
  const entries = [
    ...STATIC_PATHS.map((path) => ({ path, lastmod: undefined as string | undefined })),
    ...categories.map((c) => ({ path: `/categories/${c.slug}`, lastmod: undefined })),
    ...providers
      .filter((p) => p.status === 'published')
      .map((p) => ({ path: `/prestataires/${p.slug}`, lastmod: p.updatedAt.slice(0, 10) })),
  ];
  const urls = entries.map(
    ({ path, lastmod }) =>
      `  <url><loc>${escapeXml(base + path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildRobotsTxt(siteUrl: string, { allowIndexing }: { allowIndexing: boolean }) {
  // Une préview ou une version de démo ne doit pas finir dans Google.
  if (!allowIndexing) return 'User-agent: *\nDisallow: /\n';
  return [
    'User-agent: *',
    ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${trimSlash(siteUrl)}/sitemap.xml`,
    '',
  ].join('\n');
}

interface ProviderJsonLdInput {
  displayName: string;
  slug: string;
  bio: string;
  city: string;
  coverUrl?: string;
  categoryNames: string[];
  priceFrom?: number;
  ratingAverage?: number;
  ratingCount: number;
}

/**
 * Les données structurées schema.org d'un profil : Google peut afficher la note,
 * la ville et le prix dans ses résultats. Un prix en centimes devient des euros.
 */
export function buildProviderJsonLd(siteUrl: string, p: ProviderJsonLdInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: p.displayName,
    url: `${trimSlash(siteUrl)}/prestataires/${p.slug}`,
    description: p.bio.slice(0, 300),
    ...(p.coverUrl && { image: p.coverUrl }),
    address: { '@type': 'PostalAddress', addressLocality: p.city, addressCountry: 'FR' },
    ...(p.categoryNames.length > 0 && { knowsAbout: p.categoryNames }),
    ...(p.priceFrom !== undefined && { priceRange: `À partir de ${p.priceFrom / 100} €` }),
    // Google ignore une note sans avis : on ne la donne que s'il y en a.
    ...(p.ratingAverage !== undefined &&
      p.ratingCount > 0 && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: p.ratingAverage,
          reviewCount: p.ratingCount,
          bestRating: 5,
          worstRating: 1,
        },
      }),
  };
}

const SITE_NAME = 'Wenzee';

/** Image d'aperçu par défaut (WhatsApp, Instagram, Facebook…) : 1200 × 630, dans `public/`. */
const DEFAULT_SHARE_IMAGE = '/og-wenzee.jpg';

const DEFAULT_DESCRIPTION =
  'Trouvez des prestataires afro pour vos événements : traiteurs, danse, musique, speakers…';

/** « /pro/ » couvre /pro et tout ce qui est dessous ; « /favoris » couvre /favoris et /favoris/… */
function matchesPrefix(path: string, prefix: string) {
  const base = prefix.replace(/\/+$/, '');
  return path === base || path.startsWith(`${base}/`);
}

/** Une page peut-elle apparaître dans Google ? Non pour les espaces privés et les pages sans contenu. */
export function isIndexablePath(path: string) {
  return ![...PRIVATE_PATHS, ...NOINDEX_PATHS].some((prefix) => matchesPrefix(path, prefix));
}

const absoluteUrl = (siteUrl: string, pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${trimSlash(siteUrl)}${pathOrUrl}`;

export interface PageHeadInput {
  /** Adresse publique du site (production), ex. https://wenzee.fr */
  siteUrl: string;
  /** Chemin de la page, sans paramètres (ex. /categories/traiteurs). */
  path: string;
  /** Titre de la page, sans le nom du site : « Traiteurs » devient « Traiteurs · Wenzee ». */
  title: string;
  description?: string;
  /** Image d'aperçu (adresse complète ou chemin du site). Par défaut, l'image Wenzee. */
  image?: string;
  /** Force « noindex » (ex. page introuvable). Les espaces privés le sont déjà. */
  noindex?: boolean;
}

export interface MetaTag {
  /** `name` pour les balises classiques et Twitter, `property` pour Open Graph. */
  attribute: 'name' | 'property';
  key: string;
  content: string;
}

export interface PageHead {
  title: string;
  /** Adresse « officielle » de la page ; absente sur une page « noindex ». */
  canonical?: string;
  meta: MetaTag[];
}

/**
 * L'en-tête complet d'une page : titre, description, adresse canonique, aperçu de partage (Open Graph
 * pour WhatsApp, Instagram, Facebook, LinkedIn ; Twitter Card pour X) et consigne aux robots.
 * Fonction pure : utilisée dans le navigateur (`usePageMeta`) et, plus tard, au build et par une fonction Vercel.
 */
export function buildPageHead(input: PageHeadInput): PageHead {
  const title = `${input.title} · ${SITE_NAME}`;
  const description = input.description ?? DEFAULT_DESCRIPTION;
  const url = absoluteUrl(input.siteUrl, input.path);
  const image = absoluteUrl(input.siteUrl, input.image ?? DEFAULT_SHARE_IMAGE);
  const indexable = !input.noindex && isIndexablePath(input.path);
  const meta: MetaTag[] = [
    { attribute: 'name', key: 'description', content: description },
    { attribute: 'name', key: 'robots', content: indexable ? 'index, follow' : 'noindex, follow' },
    { attribute: 'property', key: 'og:type', content: 'website' },
    { attribute: 'property', key: 'og:site_name', content: SITE_NAME },
    { attribute: 'property', key: 'og:locale', content: 'fr_FR' },
    { attribute: 'property', key: 'og:title', content: title },
    { attribute: 'property', key: 'og:description', content: description },
    { attribute: 'property', key: 'og:url', content: url },
    { attribute: 'property', key: 'og:image', content: image },
    { attribute: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { attribute: 'name', key: 'twitter:title', content: title },
    { attribute: 'name', key: 'twitter:description', content: description },
    { attribute: 'name', key: 'twitter:image', content: image },
  ];
  return { title, ...(indexable && { canonical: url }), meta };
}
