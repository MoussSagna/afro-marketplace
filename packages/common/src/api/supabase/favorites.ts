import type { SupabaseClient } from '@supabase/supabase-js';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, unauthenticated } from './errors';

export type FavoritesApi = Pick<ApiClient, 'listFavorites' | 'addFavorite' | 'removeFavorite'>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const providerNotFound = () => new ApiError(404, 'Prestataire introuvable.', 'provider_not_found');

/** S10b : les favoris du compte connecté (table `favorites`, règles d'accès par compte). */
export function favoritesApi(supabase: SupabaseClient): FavoritesApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
  }

  return {
    async listFavorites() {
      await requireSession();
      const { data, error } = await supabase
        .from('favorites')
        .select('provider_id')
        .order('created_at', { ascending: false });
      if (error) throw fromDbError(error);
      return (data as { provider_id: string }[]).map((row) => row.provider_id);
    },

    async addFavorite(providerId) {
      await requireSession();
      if (!UUID.test(providerId)) throw providerNotFound();
      // Déjà en favori : rien à faire (ignoreDuplicates). Pas publié : refusé par la base.
      const { error } = await supabase
        .from('favorites')
        .upsert({ provider_id: providerId }, { ignoreDuplicates: true });
      if (error?.code === '42501' || error?.code === '23503') throw providerNotFound();
      if (error) throw fromDbError(error);
    },

    async removeFavorite(providerId) {
      await requireSession();
      if (!UUID.test(providerId)) return;
      const { error } = await supabase.from('favorites').delete().eq('provider_id', providerId);
      if (error) throw fromDbError(error);
    },
  };
}
