import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { findCityCenter } from '../api/geoClient';
import type { Location } from '../types';
import { queryKeys } from './queryKeys';

/**
 * « Se déplace jusqu'à Paris » : pour activer la zone de déplacement, il faut les coordonnées du
 * centre de la ville cherchée (API Géo, gardées en cache). `locate` les renvoie ; `undefined` si la
 * ville est introuvable (`failed`), ou si on a changé de ville pendant l'appel (réponse périmée).
 * `pending` et `failed` ne parlent que de la ville actuelle : en changer efface le message.
 */
export function useTravelZone(city: string | undefined) {
  const queryClient = useQueryClient();
  const [pendingCity, setPendingCity] = useState<string>();
  const [failedCity, setFailedCity] = useState<string>();
  const latestCity = useRef(city);
  useEffect(() => {
    latestCity.current = city;
  }, [city]);

  async function locate(): Promise<Location | undefined> {
    if (!city) return undefined;
    setPendingCity(city);
    setFailedCity(undefined);
    const center = await queryClient
      .fetchQuery({
        queryKey: queryKeys.cityCenter(city),
        // `null` et pas `undefined` : React Query refuse une donnée `undefined`.
        queryFn: async () => (await findCityCenter(city)) ?? null,
        staleTime: Infinity,
      })
      .catch(() => null);
    setPendingCity((current) => (current === city ? undefined : current));
    if (latestCity.current !== city) return undefined;
    if (!center) setFailedCity(city);
    return center ?? undefined;
  }

  return {
    locate,
    pending: pendingCity !== undefined && pendingCity === city,
    failed: failedCity !== undefined && failedCity === city,
  };
}
