/** Le message quand la ville cherchée n'a pas de coordonnées (faute de frappe, service indisponible). */
export const TRAVEL_ZONE_ERROR = 'Ville introuvable : impossible de calculer les déplacements.';

/** « Se déplace jusqu'à Paris » (ou « jusqu'au lieu » sans ville). */
export function travelLabel(city: string | undefined): string {
  return city ? `Se déplace jusqu’à ${city}` : 'Se déplace jusqu’au lieu';
}
