/**
 * Adresse publique du site, pour les liens « officiels » (canonical, aperçus de partage, JSON-LD).
 * Calculée au build par vite.config.ts (SITE_URL, sinon le domaine de production Vercel) ; à défaut
 * (tests), l'adresse de la page ouverte.
 */
export const siteUrl = () => import.meta.env.VITE_SITE_URL || window.location.origin;
