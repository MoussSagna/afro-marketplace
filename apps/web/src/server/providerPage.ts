/**
 * SEO-3 : la page HTML d'une fiche prestataire, préparée côté serveur (fonction Vercel `api/seo.ts`).
 * Google et WhatsApp reçoivent le nom, la ville, la description, la photo de couverture et les données
 * structurées sans exécuter le JavaScript ; une fiche inconnue ou non publiée répond un vrai « 404 ».
 * Le corps reste celui de l'application : React dessine la fiche comme avant.
 *
 * Imports relatifs en `.js` : la fonction Vercel est exécutée en modules ES par Node, qui exige l'extension.
 */
import { buildPageHead, buildProviderJsonLd, renderPageHtml } from '../lib/seo.js';

export interface ProviderPageEnv {
  /** Adresse publique du site (canonical, aperçus). */
  siteUrl: string;
  /** Projet Supabase (URL et clé PUBLIQUE). Absent, ou site en données de démo : page générique. */
  supabaseUrl?: string;
  supabaseKey?: string;
  usesMocks: boolean;
}

export interface ProviderPageResult {
  status: number;
  html: string;
  cacheControl: string;
}

/** Ce que la page lit dans la vue `public_providers` (prestataires publiés seulement). */
interface ProviderRow {
  display_name: string;
  slug: string;
  bio: string;
  cover_url: string | null;
  city: string;
  category_ids: string[];
  price_from: number | null;
  rating_average: number | string | null;
  rating_count: number;
}

const PROVIDER_COLUMNS =
  'display_name,slug,bio,cover_url,city,category_ids,price_from,rating_average,rating_count';

/** Les adresses des fiches : lettres minuscules, chiffres et tirets (comme les slugs créés par l'app). */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** En cache 5 minutes sur le réseau de Vercel, puis resservie pendant la mise à jour. */
const CACHE_FOUND = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';
const CACHE_NOT_FOUND = 'public, max-age=0, s-maxage=60';
const CACHE_ERROR = 'no-store';

const escapeJsonForHtml = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c');

async function fetchRows<T>(fetchFn: typeof fetch, env: ProviderPageEnv, query: string) {
  const response = await fetchFn(`${env.supabaseUrl!.replace(/\/+$/, '')}/rest/v1/${query}`, {
    headers: { apikey: env.supabaseKey!, accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`Supabase ${response.status}`);
  return (await response.json()) as T[];
}

export async function renderProviderPage({
  slug,
  shell,
  env,
  fetchFn = fetch,
}: {
  slug: string;
  /** La page de secours de l'application (`app.html`). */
  shell: string;
  env: ProviderPageEnv;
  fetchFn?: typeof fetch;
}): Promise<ProviderPageResult> {
  // Données de démo (MSW dans le navigateur) : rien à lire côté serveur, la page générique suffit.
  if (env.usesMocks || !env.supabaseUrl || !env.supabaseKey) {
    return { status: 200, html: shell, cacheControl: CACHE_FOUND };
  }
  const notFound = () => ({
    status: 404,
    html: renderPageHtml(
      shell,
      buildPageHead({
        siteUrl: env.siteUrl,
        path: `/prestataires/${slug}`,
        title: 'Prestataire introuvable',
        description: 'Ce prestataire n’existe pas ou n’est plus visible sur Wenzee.',
        noindex: true,
      }),
    ),
    cacheControl: CACHE_NOT_FOUND,
  });
  if (!SLUG.test(slug)) return notFound();

  try {
    const [row] = await fetchRows<ProviderRow>(
      fetchFn,
      env,
      `public_providers?select=${PROVIDER_COLUMNS}&slug=eq.${slug}&limit=1`,
    );
    if (!row) return notFound();
    const categories =
      row.category_ids.length > 0
        ? await fetchRows<{ name: string }>(
            fetchFn,
            env,
            `categories?select=name&id=in.(${row.category_ids.join(',')})`,
          )
        : [];
    const head = buildPageHead({
      siteUrl: env.siteUrl,
      path: `/prestataires/${row.slug}`,
      // Mêmes textes que la fiche dans le navigateur (ProviderProfilePage).
      title: `${row.display_name}, ${row.city}`,
      description: row.bio.slice(0, 160),
      image: row.cover_url ?? undefined,
    });
    const jsonLd = buildProviderJsonLd(env.siteUrl, {
      displayName: row.display_name,
      slug: row.slug,
      bio: row.bio,
      city: row.city,
      coverUrl: row.cover_url ?? undefined,
      categoryNames: categories.map((c) => c.name),
      priceFrom: row.price_from ?? undefined,
      ratingAverage: row.rating_average === null ? undefined : Number(row.rating_average),
      ratingCount: row.rating_count,
    });
    const html = renderPageHtml(shell, head).replace(
      '</head>',
      `  <script type="application/ld+json">${escapeJsonForHtml(jsonLd)}</script>\n  </head>`,
    );
    return { status: 200, html, cacheControl: CACHE_FOUND };
  } catch {
    // Supabase injoignable : la fiche s'ouvre quand même (en-tête générique), sans cache.
    return { status: 200, html: shell, cacheControl: CACHE_ERROR };
  }
}
