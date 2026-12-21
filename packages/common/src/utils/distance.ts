import type { Location } from '../types';

const EARTH_RADIUS_KM = 6371;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * La distance « à vol d'oiseau » entre deux points GPS, en km (formule de haversine).
 * Même calcul que `public.distance_km` côté Supabase.
 */
export function distanceKm(a: Location, b: Location): number {
  const dLat = radians(b.lat - a.lat);
  const dLng = radians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Le prestataire se déplace-t-il jusqu'à ce point (son rayon de déplacement le couvre) ? */
export function travelsTo(
  provider: { location?: Location; travelRadiusKm: number },
  point: Location,
): boolean {
  return !!provider.location && distanceKm(provider.location, point) <= provider.travelRadiusKm;
}
