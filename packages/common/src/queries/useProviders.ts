import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useCallback } from 'react';
import type { ProviderSearchFilters } from '../types';
import { useApiClient } from './ApiClientContext';
import { queryKeys } from './queryKeys';

/**
 * Recherche de prestataires (P2, P4). Les anciens résultats restent affichés pendant le chargement des nouveaux.
 * `enabled: false` pour ne rien charger (ex. l'écran Favoris sans favori).
 */
export function useProviderSearch(
  filters: ProviderSearchFilters,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.providers.search(filters),
    queryFn: () => api.searchProviders(filters),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/**
 * L'histogramme des prix au-dessus du curseur de budget (site et app).
 * On retire ce qui ne change pas la répartition des prix (budget, tri, page) : bouger le curseur
 * ne recharge donc pas l'histogramme.
 */
export function usePriceHistogram(filters: ProviderSearchFilters) {
  const api = useApiClient();
  const {
    budgetMin: _budgetMin,
    budgetMax: _budgetMax,
    sort: _sort,
    page: _page,
    pageSize: _pageSize,
    ...rest
  } = filters;
  return useQuery({
    queryKey: queryKeys.providers.priceHistogram(rest),
    queryFn: () => api.getPriceHistogram(rest),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

/**
 * La même recherche, page après page, pour une liste qui charge la suite en défilant (app mobile).
 * `data.pages` contient les pages déjà chargées ; `fetchNextPage()` demande la suivante.
 */
export function useInfiniteProviderSearch(filters: Omit<ProviderSearchFilters, 'page'>) {
  const api = useApiClient();
  return useInfiniteQuery({
    queryKey: queryKeys.providers.searchPages(filters),
    queryFn: ({ pageParam }) => api.searchProviders({ ...filters, page: pageParam }),
    initialPageParam: 1,
    // Encore des résultats après cette page ? Alors la suivante, sinon on s'arrête (undefined).
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.total ? last.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

/** Le profil public d'un prestataire (P5). */
export function useProvider(slug: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.providers.detail(slug),
    queryFn: () => api.getProviderBySlug(slug),
    // Un slug vide = rien à charger (utile quand on attend une autre donnée).
    enabled: slug !== '',
  });
}

/**
 * Précharge le profil d'un prestataire (même cache que `useProvider`) : appelé au survol ou au focus d'une carte,
 * la fiche s'affiche ensuite tout de suite (utile pour la transition carte → fiche de l'accueil).
 * Sans effet si le profil est déjà en cache et frais.
 */
export function usePrefetchProvider() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  return useCallback(
    (slug: string) =>
      void queryClient.prefetchQuery({
        queryKey: queryKeys.providers.detail(slug),
        queryFn: () => api.getProviderBySlug(slug),
        staleTime: 60 * 1000,
      }),
    [api, queryClient],
  );
}

export function useProviderReviews(providerId: string | undefined) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.providers.reviews(providerId ?? ''),
    queryFn: () => api.listProviderReviews(providerId!),
    enabled: !!providerId,
  });
}

/** Les jours où le prestataire n'est pas disponible, entre deux dates (incluses). */
export function useUnavailableDates(
  providerId: string | undefined,
  range: { from: string; to: string },
) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.providers.unavailableDates(providerId ?? '', range),
    queryFn: () => api.listUnavailableDates(providerId!, range),
    enabled: !!providerId,
  });
}

export function useCulturalOrigins() {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.culturalOrigins,
    queryFn: () => api.listCulturalOrigins(),
    staleTime: 60 * 60 * 1000,
  });
}
