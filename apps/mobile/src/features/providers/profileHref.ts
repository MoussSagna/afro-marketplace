import type { Href } from 'expo-router';

/**
 * L'adresse du profil d'un prestataire (« /prestataires/saveurs-de-dakar », comme sur le site). Ouvert depuis
 * un événement (`?evenement=`), le profil le transmet à la demande de devis, qui part pour CET événement.
 * `tab` : l'onglet déjà ouvert (`?onglet=avis`, comme sur le site).
 */
export function profileHref(slug: string, eventId?: string, tab?: 'avis'): Href {
  return {
    pathname: '/prestataires/[slug]',
    params: { slug, ...(eventId && { evenement: eventId }), ...(tab && { onglet: tab }) },
  };
}
