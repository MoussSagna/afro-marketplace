import { canAccessClientArea, useEvent, type EventDetails } from '@afro/common';
import { useSearchParams } from 'react-router';
import { useSessionStore } from '@/stores/session';
import { EVENT_SEARCH_PARAM } from './eventSearch';

/**
 * Le contexte « pour un événement » de la recherche et de la fiche prestataire (`?evenement=<id>`).
 *
 * Renvoie l'événement (et ses prestataires, pour savoir qui est déjà ajouté), chargé avec `useEvent`,
 * ou `null` :
 * - pas de paramètre `evenement` ;
 * - visiteur non connecté ou compte prestataire (on ne charge même pas l'événement) ;
 * - événement introuvable, supprimé ou d'un autre compte (le serveur répond 404) : la page marche
 *   alors normalement, sans message d'erreur ;
 * - pendant le chargement (le bandeau apparaît une fois l'événement là).
 */
export function useEventSearchContext(): EventDetails | null {
  const [params] = useSearchParams();
  const user = useSessionStore((state) => state.user);
  const asked = params.get(EVENT_SEARCH_PARAM)?.trim() ?? '';
  const eventId = asked && user && canAccessClientArea(user) ? asked : '';
  // `useEvent('')` ne lance aucune requête.
  const details = useEvent(eventId);
  if (!eventId || !details.isSuccess || details.data.event.deletedAt) return null;
  return details.data;
}
