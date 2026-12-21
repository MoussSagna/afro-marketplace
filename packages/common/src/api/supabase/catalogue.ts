import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { isoDateSchema, priceHistogramSchema, providerSearchFiltersSchema } from '../../schemas';
import type { ProviderSearchFilters } from '../../types';
import { daysBetween } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError } from './errors';
import {
  CARD_COLUMNS,
  toCategory,
  toCulturalOrigin,
  toMedia,
  toOffering,
  toProviderCard,
  toPublicProviderProfile,
  toReviewWithAuthor,
  type CardRow,
  type CategoryRow,
  type MediaRow,
  type OfferingRow,
  type OriginRow,
  type PublicProviderRow,
  type PublicReviewRow,
} from './mappers';

type CatalogueApi = Pick<
  ApiClient,
  | 'listCategories'
  | 'listCulturalOrigins'
  | 'listFeaturedProviders'
  | 'searchProviders'
  | 'getPriceHistogram'
  | 'getProviderBySlug'
  | 'listUnavailableDates'
  | 'listProviderReviews'
>;

/** Mêmes valeurs que le faux serveur (FEATURED_PROVIDERS_COUNT, DEFAULT_PAGE_SIZE). */
const FEATURED_COUNT = 8;
const DEFAULT_PAGE_SIZE = 12;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const providerNotFound = () => new ApiError(404, 'Prestataire introuvable.', 'provider_not_found');

/**
 * S3 : le catalogue en lecture (tout le monde, connecté ou non).
 * Les prestataires sont lus dans la vue `public_providers` (publiés seulement, sans les
 * colonnes internes) ; la recherche et les dates indisponibles sont des fonctions SQL.
 */
export function catalogueApi(supabase: SupabaseClient): CatalogueApi {
  /** Un prestataire publié, par id ou par slug (comme le faux serveur). */
  async function findPublic(idOrSlug: string): Promise<PublicProviderRow> {
    const column = UUID.test(idOrSlug) ? 'id' : 'slug';
    const { data, error } = await supabase
      .from('public_providers')
      .select('*')
      .eq(column, idOrSlug)
      .maybeSingle<PublicProviderRow>();
    if (error) throw fromDbError(error);
    if (!data) throw providerNotFound();
    return data;
  }

  return {
    async listCategories() {
      // Les groupes, puis chacune de leurs sous-catégories dans l'ordre (comme le jeu de démo).
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, parent_id, icon, position')
        .returns<CategoryRow[]>();
      if (error) throw fromDbError(error);
      const groups = data.filter((c) => !c.parent_id).sort((a, b) => a.position - b.position);
      const childrenOf = (id: string) =>
        data.filter((c) => c.parent_id === id).sort((a, b) => a.position - b.position);
      return [...groups, ...groups.flatMap((group) => childrenOf(group.id))].map(toCategory);
    },

    async listCulturalOrigins() {
      const { data, error } = await supabase
        .from('cultural_origins')
        .select('id, name, slug, region')
        .order('name')
        .returns<OriginRow[]>();
      if (error) throw fromDbError(error);
      return data.map(toCulturalOrigin);
    },

    async listFeaturedProviders() {
      // Les mieux notés parmi les profils publiés. Plus tard : mise en avant payante.
      const { data, error } = await supabase
        .from('public_providers')
        .select(CARD_COLUMNS)
        .order('rating_average', { ascending: false })
        .order('rating_count', { ascending: false })
        .order('created_at')
        .limit(FEATURED_COUNT)
        .returns<CardRow[]>();
      if (error) throw fromDbError(error);
      return data.map(toProviderCard);
    },

    async searchProviders(filters) {
      const parsed = providerSearchFiltersSchema.safeParse(filters);
      if (!parsed.success) {
        throw new ApiError(400, 'Les filtres de recherche sont invalides.', 'invalid_filters');
      }
      const f = parsed.data;
      const page = f.page ?? 1;
      const pageSize = f.pageSize ?? DEFAULT_PAGE_SIZE;
      const { data, error } = await supabase.rpc('search_providers', {
        ...matchArgs(f),
        p_budget_min: f.budgetMin ?? null,
        p_budget_max: f.budgetMax ?? null,
        p_sort: f.sort ?? 'relevance',
        p_page: page,
        p_page_size: pageSize,
      });
      if (error) throw fromDbError(error);
      const rows = (data ?? []) as (CardRow & { total: number })[];
      return {
        items: rows.map(toProviderCard),
        total: Number(rows[0]?.total ?? 0),
        page,
        pageSize,
      };
    },

    async getPriceHistogram(filters) {
      const parsed = providerSearchFiltersSchema.safeParse(filters);
      if (!parsed.success) {
        throw new ApiError(400, 'Les filtres de recherche sont invalides.', 'invalid_filters');
      }
      // Sans le budget : l'histogramme montre TOUS les prix, la fourchette se colore dessus.
      const { data, error } = await supabase.rpc('search_price_histogram', matchArgs(parsed.data));
      if (error) throw fromDbError(error);
      return priceHistogramSchema.parse(data);
    },

    async getProviderBySlug(slug) {
      const profile = await findPublic(slug);
      const [offerings, media] = await Promise.all([
        supabase
          .from('offerings')
          .select('*')
          .eq('provider_id', profile.id)
          .eq('is_active', true)
          .order('created_at')
          .returns<OfferingRow[]>(),
        supabase
          .from('media')
          .select('*')
          .eq('provider_id', profile.id)
          .order('position')
          .returns<MediaRow[]>(),
      ]);
      if (offerings.error) throw fromDbError(offerings.error);
      if (media.error) throw fromDbError(media.error);
      return {
        profile: toPublicProviderProfile(profile),
        offerings: offerings.data.map(toOffering),
        media: media.data.map(toMedia),
      };
    },

    async listUnavailableDates(providerId, range) {
      const from = isoDateSchema.safeParse(range.from);
      const to = isoDateSchema.safeParse(range.to);
      if (!from.success || !to.success) throw invalidRange();
      const span = daysBetween(from.data, to.data);
      if (span < 0 || span > 400) throw invalidRange();
      const profile = await findPublic(providerId);
      const { data, error } = await supabase.rpc('provider_unavailable_dates', {
        p_provider_id: profile.id,
        p_from: from.data,
        p_to: to.data,
      });
      if (error) throw fromDbError(error);
      return z.array(isoDateSchema).parse(data ?? []);
    },

    async listProviderReviews(providerId) {
      const profile = await findPublic(providerId);
      const { data, error } = await supabase
        .from('public_reviews')
        .select('*')
        .eq('provider_id', profile.id)
        .order('created_at', { ascending: false })
        .returns<PublicReviewRow[]>();
      if (error) throw fromDbError(error);
      return data.map(toReviewWithAuthor);
    },
  };
}

/** Les filtres communs à la recherche et à l'histogramme (budget à part), au format SQL. */
function matchArgs(f: ProviderSearchFilters) {
  return {
    p_q: f.q ?? null,
    p_ids: f.ids ?? null,
    p_category: f.category ?? null,
    p_subcategories: f.subcategories?.length ? f.subcategories : null,
    p_languages: f.languages?.length ? f.languages : null,
    p_event_types: f.eventTypes?.length ? f.eventTypes : null,
    p_origins: f.origins ?? null,
    p_city: f.city ?? null,
    p_travel_lat: f.travelTo?.lat ?? null,
    p_travel_lng: f.travelTo?.lng ?? null,
    p_date: f.date ?? null,
    p_guests: f.guests ?? null,
    p_min_rating: f.minRating ?? null,
    p_verified_only: f.verifiedOnly ?? false,
  };
}

const invalidRange = () => new ApiError(400, 'Période invalide.', 'invalid_range');
