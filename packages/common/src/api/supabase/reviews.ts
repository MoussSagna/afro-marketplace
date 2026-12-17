import type { SupabaseClient } from '@supabase/supabase-js';
import {
  createReportInputSchema,
  createReviewInputSchema,
  replyToReviewInputSchema,
  reviewWithAuthorSchema,
} from '../../schemas';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  toPublicUser,
  toReport,
  toReview,
  type PublicUserJson,
  type ReportRow,
  type ReviewRow,
  toUserWarning,
  type UserWarningRow,
} from './mappers';

type ReviewsApi = Pick<
  ApiClient,
  | 'createReview'
  | 'replyToReview'
  | 'listMyReviews'
  | 'createReport'
  | 'listMyWarnings'
  | 'acknowledgeWarning'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * S7 : avis et signalements. Laisser un avis (règle n° 6) et y répondre sont des fonctions
 * SQL ; la note du prestataire est recalculée par un trigger (règle n° 8).
 */
export function reviewsApi(supabase: SupabaseClient): ReviewsApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
    return data.session;
  }

  return {
    async createReview(input) {
      await requireSession();
      const data = parseInput(createReviewInputSchema, input);
      if (!UUID.test(data.bookingId)) {
        throw new ApiError(404, 'Réservation introuvable.', 'booking_not_found');
      }
      const { data: row, error } = await supabase
        .rpc('create_review', {
          p_booking_id: data.bookingId,
          p_rating: data.rating,
          p_sub_ratings: data.subRatings ?? null,
          p_comment: data.comment ?? null,
        })
        .single<ReviewRow>();
      if (error) throw fromDbError(error);
      return toReview(row);
    },

    async replyToReview(reviewId, input) {
      await requireSession();
      if (!UUID.test(reviewId)) throw new ApiError(404, 'Avis introuvable.', 'review_not_found');
      const { reply } = parseInput(replyToReviewInputSchema, input);
      const { data, error } = await supabase
        .rpc('reply_to_review', { p_review_id: reviewId, p_reply: reply })
        .single<ReviewRow>();
      if (error) throw fromDbError(error);
      return toReview(data);
    },

    async listMyReviews() {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;
      const { data: provider } = userId
        ? await supabase.from('provider_profiles').select('id').eq('user_id', userId).maybeSingle()
        : { data: null };
      if (!provider) throw new ApiError(403, 'Réservé aux prestataires.', 'not_provider');
      const { data, error } = await supabase
        .from('my_received_reviews')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw fromDbError(error);
      return (data as { review: ReviewRow; author: PublicUserJson }[]).map((row) =>
        reviewWithAuthorSchema.parse({ ...toReview(row.review), author: toPublicUser(row.author) }),
      );
    },

    async createReport(input) {
      await requireSession();
      const data = parseInput(createReportInputSchema, input);
      if (!UUID.test(data.targetId)) {
        throw new ApiError(400, 'Contenu signalé inconnu.', 'invalid_input');
      }
      const { data: row, error } = await supabase
        .from('reports')
        .insert({
          target_type: data.targetType,
          target_id: data.targetId,
          reason: data.reason,
          details: data.details || null,
        })
        .select('*')
        .single<ReportRow>();
      if (error) throw fromDbError(error);
      return toReport(row);
    },

    async listMyWarnings() {
      const session = await requireSession();
      const { data, error } = await supabase
        .from('user_warnings')
        .select('id, user_id, message, created_at, acknowledged_at')
        // Un admin lit tous les avertissements (règle d'accès) : on garde les siens.
        .eq('user_id', session.user.id)
        .is('acknowledged_at', null)
        .order('created_at');
      if (error) throw fromDbError(error);
      return (data as UserWarningRow[]).map(toUserWarning);
    },

    async acknowledgeWarning(warningId) {
      await requireSession();
      if (!UUID.test(warningId)) {
        throw new ApiError(404, 'Avertissement introuvable.', 'warning_not_found');
      }
      const { error } = await supabase.rpc('acknowledge_warning', { p_warning_id: warningId });
      if (error) throw fromDbError(error);
    },
  };
}
