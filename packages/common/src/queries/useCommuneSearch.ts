import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { COMMUNE_SEARCH_MIN_LENGTH, searchCommunes } from '../api/geoClient';
import { queryKeys } from './queryKeys';

/** Le délai après la dernière frappe avant d'appeler l'API (évite un appel par lettre). */
export const COMMUNE_SEARCH_DELAY_MS = 300;

/** Renvoie `value`, mais seulement une fois qu'elle n'a plus bougé pendant `delayMs`. */
export function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

/**
 * Les communes qui correspondent au texte tapé (API Géo), 300 ms après la dernière frappe.
 * Les réponses restent en cache : retaper « Par » ne relance pas d'appel.
 */
export function useCommuneSearch(
  text: string,
  { limit = 8, delayMs = COMMUNE_SEARCH_DELAY_MS }: { limit?: number; delayMs?: number } = {},
) {
  const query = useDebouncedValue(text.trim(), delayMs);
  const enabled = query.length >= COMMUNE_SEARCH_MIN_LENGTH;
  const result = useQuery({
    queryKey: queryKeys.communes(query, limit),
    queryFn: ({ signal }) => searchCommunes(query, { limit, signal }),
    enabled,
    // La liste des communes ne bouge pas pendant une visite.
    staleTime: Infinity,
    // Pendant qu'on tape, on garde les résultats précédents au lieu de vider la liste.
    placeholderData: keepPreviousData,
    retry: 1,
  });
  return {
    communes: enabled ? (result.data ?? []) : [],
    /** Vrai pendant l'attente des 300 ms ou de la réponse. */
    isSearching: text.trim() !== query || (enabled && result.isFetching),
    isError: enabled && result.isError,
  };
}
