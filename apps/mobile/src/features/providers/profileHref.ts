import type { Href } from 'expo-router';

/**
 * L'adresse du profil d'un prestataire (« /prestataires/saveurs-de-dakar », comme sur le site). Ouvert depuis
 * un événement (`?evenement=`), le profil le transmet à la demande de devis, qui part pour CET événement.
 */
export function profileHref(slug: string, eventId?: string): Href {
  return {
    pathname: '/prestataires/[slug]',
    params: { slug, ...(eventId && { evenement: eventId }) },
  };
}
