import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { buildPageHead, type MetaTag } from '@/lib/seo';
import { siteUrl } from '@/lib/siteUrl';

interface PageMetaOptions {
  /** Image d'aperçu de partage (ex. la couverture d'un prestataire). */
  image?: string;
  /** Page à garder hors de Google (ex. page introuvable). */
  noindex?: boolean;
}

function setMeta({ attribute, key, content }: MetaTag) {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.append(meta);
  }
  meta.content = content;
}

function setCanonical(href: string | undefined) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = href;
}

/**
 * En-tête de la page pour Google et les aperçus de partage (WhatsApp, Instagram…) : titre de l'onglet,
 * description, adresse canonique, balises Open Graph et consigne aux robots (voir `buildPageHead`).
 * usePageMeta('Traiteurs', 'Les meilleurs traiteurs afro…') → « Traiteurs · Wenzee ».
 */
export function usePageMeta(
  title: string | undefined,
  description?: string,
  { image, noindex }: PageMetaOptions = {},
) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!title) return;
    const head = buildPageHead({
      siteUrl: siteUrl(),
      path: pathname,
      title,
      description,
      image,
      noindex,
    });
    document.title = head.title;
    head.meta.forEach(setMeta);
    setCanonical(head.canonical);
  }, [title, description, image, noindex, pathname]);
}
