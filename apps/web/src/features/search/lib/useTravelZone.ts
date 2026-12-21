import { findCityCenter, type Location } from '@afro/common';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

/** Le message quand la ville cherchée n'a pas de coordonnées (faute de frappe, service indisponible). */
const TRAVEL_ZONE_ERROR = 'Ville introuvable : impossible de calculer les déplacements.';

/**
 * « Se déplace jusqu'à Paris » : pour activer la zone de déplacement, il faut les coordonnées du
 * centre de la ville cherchée (API Géo, gardées en cache). `locate` les renvoie, ou `undefined`
 * (avec `error`) si la ville est introuvable ; `pending` pendant l'appel.
 */
export function useTravelZone() {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function locate(city: string): Promise<Location | undefined> {
    setPending(true);
    setError(undefined);
    try {
      const center = await queryClient.fetchQuery({
        queryKey: ['city-center', city.trim().toLowerCase()],
        // `null` et pas `undefined` : React Query refuse une donnée `undefined`.
        queryFn: async () => (await findCityCenter(city)) ?? null,
        staleTime: Infinity,
      });
      if (!center) setError(TRAVEL_ZONE_ERROR);
      return center ?? undefined;
    } catch {
      setError(TRAVEL_ZONE_ERROR);
      return undefined;
    } finally {
      setPending(false);
    }
  }

  return { locate, pending, error, clearError: () => setError(undefined) };
}

/** « Se déplace jusqu'à Paris » (ou « jusqu'au lieu » sans ville). */
export function travelLabel(city: string | undefined): string {
  return city ? `Se déplace jusqu’à ${city}` : 'Se déplace jusqu’au lieu';
}
