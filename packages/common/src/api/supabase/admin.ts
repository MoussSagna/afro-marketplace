import type { SupabaseClient } from '@supabase/supabase-js';
import { toPublicUser as publicUserOf } from '../../mocks/mappers';
import {
  adminReportSchema,
  adminUserActivitySchema,
  adminProviderActionInputSchema,
  moderateProviderInputSchema,
  resolveReportInputSchema,
  setUserStatusInputSchema,
} from '../../schemas';
import {
  adminActivityLimit,
  buildAdminActivity,
  buildAdminUserDetails,
  describeReportTarget,
  searchAdminProviders,
  searchAdminUsers,
  type AdminTargetData,
} from '../../utils/adminViews';
import type { AdminUserActivity } from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  PROFILE_COLUMNS,
  toMedia,
  toMessage,
  toModerationAction,
  toOffering,
  toProviderProfile,
  toReport,
  toReview,
  toUser,
  type MediaRow,
  type MessageRow,
  type ModerationActionRow,
  type OfferingRow,
  type ProfileRow,
  type ProviderProfileRow,
  type ReportRow,
  type ReviewRow,
} from './mappers';

type AdminApi = Pick<
  ApiClient,
  | 'getAdminOverview'
  | 'getAdminActivity'
  | 'listProvidersToReview'
  | 'listAdminProviders'
  | 'getAdminProvider'
  | 'moderateProvider'
  | 'updateAdminProvider'
  | 'listReports'
  | 'resolveReport'
  | 'listUsers'
  | 'getAdminUser'
  | 'setUserStatus'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const providerNotFound = () => new ApiError(404, 'Prestataire introuvable.', 'provider_not_found');

/** Lance la requête et renvoie ses lignes, ou l'erreur traduite. */
async function rows<T>(
  query: PromiseLike<{ data: unknown; error: Parameters<typeof fromDbError>[0] | null }>,
): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw fromDbError(error);
  return data as T[];
}

/**
 * S9 : l'administration. Les décisions sont des fonctions SQL (vérification du rôle admin,
 * journal de modération) ; les écrans sont assemblés par utils/adminViews.ts, le MÊME code que
 * le faux serveur. Les admins lisent les tables grâce à des règles d'accès dédiées.
 */
export function adminApi(supabase: SupabaseClient): AdminApi {
  /** 401 sans session, 403 pour un compte qui n'est pas admin (comme le faux serveur). */
  async function requireAdmin() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
    const { data: isAdmin, error } = await supabase.rpc('is_admin');
    if (error) throw fromDbError(error);
    if (!isAdmin) throw new ApiError(403, 'Réservé aux admins.', 'forbidden');
  }

  const allUsers = async () =>
    (await rows<ProfileRow>(supabase.from('profiles').select(PROFILE_COLUMNS))).map(toUser);
  const allProviders = async () =>
    (await rows<ProviderProfileRow>(supabase.from('provider_profiles').select('*'))).map(
      toProviderProfile,
    );
  const allReports = async () =>
    (await rows<ReportRow>(supabase.from('reports').select('*'))).map(toReport);

  /** Tout ce qu'il faut pour décrire les contenus signalés ou modérés. */
  async function targetData(targetIds: string[]): Promise<AdminTargetData> {
    const ids = [...new Set(targetIds)];
    const [users, providers, reviews, messages, media] = await Promise.all([
      allUsers(),
      allProviders(),
      rows<ReviewRow>(supabase.from('reviews').select('*').in('id', ids)),
      // Les admins ne lisent que les messages signalés (règle d'accès).
      rows<MessageRow>(supabase.from('messages').select('*').in('id', ids)),
      rows<MediaRow>(supabase.from('media').select('*').in('id', ids)),
    ]);
    return {
      users,
      providers,
      reviews: reviews.map(toReview),
      messages: messages.map(toMessage),
      media: media.map(toMedia),
    };
  }

  return {
    async getAdminOverview() {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw unauthenticated();
      const { data, error } = await supabase.rpc('admin_overview');
      if (error) throw fromDbError(error);
      const counts = data as Record<string, number>;
      return {
        providersToReview: counts.providers_to_review!,
        openReports: counts.open_reports!,
        publishedProviders: counts.published_providers!,
        users: counts.users!,
      };
    },

    async getAdminActivity(query = {}) {
      await requireAdmin();
      const [reports, actions] = await Promise.all([
        allReports(),
        rows<ModerationActionRow>(supabase.from('moderation_actions').select('*')),
      ]);
      const moderationActions = actions.map(toModerationAction);
      const data = await targetData([
        ...reports.map((r) => r.targetId),
        ...moderationActions.map((a) => a.targetId),
      ]);
      return buildAdminActivity({ ...data, reports, moderationActions }).slice(
        0,
        adminActivityLimit(query.limit),
      );
    },

    async listProvidersToReview() {
      await requireAdmin();
      const list = await rows<ProviderProfileRow>(
        supabase
          .from('provider_profiles')
          .select('*')
          .eq('status', 'pending_review')
          .order('updated_at'),
      );
      return list.map(toProviderProfile);
    },

    async getAdminProvider(providerId) {
      await requireAdmin();
      if (!UUID.test(providerId)) throw providerNotFound();
      const { data: profile, error } = await supabase
        .from('provider_profiles')
        .select('*')
        .eq('id', providerId)
        .maybeSingle<ProviderProfileRow>();
      if (error) throw fromDbError(error);
      if (!profile) throw providerNotFound();
      const [offerings, media, owner, history] = await Promise.all([
        rows<OfferingRow>(
          supabase
            .from('offerings')
            .select('*')
            .eq('provider_id', providerId)
            .order('created_at')
            .order('id'),
        ),
        rows<MediaRow>(
          supabase.from('media').select('*').eq('provider_id', providerId).order('position'),
        ),
        rows<ProfileRow>(
          supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', profile.user_id),
        ),
        rows<ModerationActionRow>(
          supabase
            .from('moderation_actions')
            .select('*')
            .eq('target_type', 'provider')
            .eq('target_id', providerId)
            .order('created_at', { ascending: false }),
        ),
      ]);
      return {
        profile: toProviderProfile(profile),
        offerings: offerings.map(toOffering),
        media: media.map(toMedia),
        owner: toUser(owner[0]!),
        history: history.map(toModerationAction),
      };
    },

    async moderateProvider(providerId, input) {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw unauthenticated();
      if (!UUID.test(providerId)) throw providerNotFound();
      const decision = parseInput(moderateProviderInputSchema, input);
      const { data, error } = await supabase
        .rpc('admin_moderate_provider', {
          p_provider_id: providerId,
          p_decision: decision.decision,
          p_reason: decision.decision === 'validate' ? null : decision.reason,
          p_is_pro_verified: decision.decision === 'validate' && decision.isProVerified,
        })
        .single<ProviderProfileRow>();
      if (error) throw fromDbError(error);
      return toProviderProfile(data);
    },

    async updateAdminProvider(providerId, input) {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw unauthenticated();
      if (!UUID.test(providerId)) throw providerNotFound();
      const action = parseInput(adminProviderActionInputSchema, input);
      const { data, error } = await supabase
        .rpc('admin_update_provider', {
          p_provider_id: providerId,
          p_action: action.action,
          p_reason: action.action === 'unpublish' ? action.reason : null,
          p_is_pro_verified: action.action === 'set_pro_verified' ? action.isProVerified : null,
        })
        .single<ProviderProfileRow>();
      if (error) throw fromDbError(error);
      return toProviderProfile(data);
    },

    async listReports(status) {
      await requireAdmin();
      let query = supabase.from('reports').select('*').order('created_at', { ascending: false });
      if (status) query = query.eq('status', status);
      const reports = (await rows<ReportRow>(query)).map(toReport);
      const [data, warnings] = await Promise.all([
        targetData(reports.map((r) => r.targetId)),
        // Pour « Auteur : … · 2 avertissements ».
        rows<ModerationActionRow>(
          supabase.from('moderation_actions').select('*').eq('action', 'warn_user'),
        ),
      ]);
      const withWarnings = { ...data, moderationActions: warnings.map(toModerationAction) };
      return reports.map((report) =>
        adminReportSchema.parse({
          ...report,
          reporter: publicUserOf(data.users.find((u) => u.id === report.reporterId)!),
          target: describeReportTarget(withWarnings, report),
        }),
      );
    },

    async resolveReport(reportId, input) {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw unauthenticated();
      if (!UUID.test(reportId)) {
        throw new ApiError(404, 'Signalement introuvable.', 'report_not_found');
      }
      const { outcome, note, hideContent } = parseInput(resolveReportInputSchema, input);
      const { data, error } = await supabase
        .rpc('admin_resolve_report', {
          p_report_id: reportId,
          p_outcome: outcome,
          p_note: note || null,
          p_hide_content: outcome === 'warn_user' && hideContent === true,
        })
        .single<ReportRow>();
      if (error) throw fromDbError(error);
      return toReport(data);
    },

    async listAdminProviders(query) {
      await requireAdmin();
      const [providers, users, categories] = await Promise.all([
        allProviders(),
        allUsers(),
        rows<{ id: string; parent_id: string | null }>(
          supabase.from('categories').select('id, parent_id'),
        ),
      ]);
      return searchAdminProviders(
        {
          providers,
          users,
          categories: categories.map((c) => ({ id: c.id, parentId: c.parent_id ?? undefined })),
        },
        query,
      );
    },

    async listUsers(query) {
      await requireAdmin();
      const [users, providers] = await Promise.all([allUsers(), allProviders()]);
      return searchAdminUsers({ users, providers }, query);
    },

    async getAdminUser(userId) {
      await requireAdmin();
      const notFound = () => new ApiError(404, 'Utilisateur introuvable.', 'user_not_found');
      if (!UUID.test(userId)) throw notFound();
      const [users, providers, reports, actions] = await Promise.all([
        allUsers(),
        allProviders(),
        allReports(),
        rows<ModerationActionRow>(supabase.from('moderation_actions').select('*')),
      ]);
      if (!users.some((u) => u.id === userId)) throw notFound();
      const providerIds = providers.filter((p) => p.userId === userId).map((p) => p.id);
      const ownReviews = rows<ReviewRow>(
        supabase
          .from('reviews')
          .select('*')
          .or(
            [`author_id.eq.${userId}`, ...providerIds.map((id) => `provider_id.eq.${id}`)].join(
              ',',
            ),
          ),
      );
      const [targets, mine, activity] = await Promise.all([
        targetData(reports.map((r) => r.targetId)),
        ownReviews,
        supabase.rpc('admin_user_activity', { p_user_id: userId }),
      ]);
      if (activity.error) throw fromDbError(activity.error);
      const raw = activity.data as AdminUserActivity;
      const reviews = new Map(targets.reviews.map((r) => [r.id, r]));
      for (const row of mine) reviews.set(row.id, toReview(row));
      const details = buildAdminUserDetails(
        {
          ...targets,
          users,
          providers,
          reviews: [...reviews.values()],
          reports,
          moderationActions: actions.map(toModerationAction),
        },
        userId,
        adminUserActivitySchema.parse({
          ...raw,
          quoteRequests: raw.quoteRequests.map((r) => ({
            ...r,
            createdAt: new Date(r.createdAt).toISOString(),
          })),
        }),
      );
      if (!details) throw notFound();
      return details;
    },

    async setUserStatus(userId, input) {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw unauthenticated();
      if (!UUID.test(userId)) throw new ApiError(404, 'Utilisateur introuvable.', 'user_not_found');
      const { status, note } = parseInput(setUserStatusInputSchema, input);
      const { data, error } = await supabase
        .rpc('admin_set_user_status', { p_user_id: userId, p_status: status, p_note: note })
        .single<ProfileRow>();
      if (error) throw fromDbError(error);
      return toUser(data);
    },
  };
}
