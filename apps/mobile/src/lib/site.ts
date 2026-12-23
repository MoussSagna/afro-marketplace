/**
 * L'adresse du site Wenzee, pour les pages qui n'existent que là (pages légales, FAQ…) et pour les liens
 * partagés. En attendant le vrai domaine : l'adresse Vercel de la production. À changer ICI seulement (ou
 * avec `EXPO_PUBLIC_SITE_URL`) le jour où le domaine existe, voir questions-ouvertes.md n° 14.
 */
export const SITE_URL = (
  process.env.EXPO_PUBLIC_SITE_URL ?? 'https://afromarket-delta.vercel.app'
).replace(/\/$/, '');

/** Les pages du site ouvertes depuis l'app. */
export const SITE_PAGES = {
  /** La création du profil d'un nouveau prestataire (compte prestataire sans profil). */
  providerOnboarding: '/pro/onboarding',
  /** « Mon profil » de l'espace pro : les sections du profil s'y modifient (en attendant le lot M15c). */
  providerProfile: '/pro/profil',
  legalNotice: '/mentions-legales',
  privacy: '/confidentialite',
  faq: '/faq',
  terms: '/cgu',
} as const;

/** La page publique d'un prestataire sur le site : le lien qu'on partage. */
export const providerPageUrl = (slug: string) => siteUrl(`/prestataires/${slug}`);

export function siteUrl(path: string) {
  return `${SITE_URL}${path}`;
}
