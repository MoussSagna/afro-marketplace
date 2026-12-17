import { delay, http, HttpResponse } from 'msw';
import { canChangeProviderStatus, computeProviderRating } from '../../rules';
import {
  moderateProviderInputSchema,
  adminProviderActionInputSchema,
  adminProviderSortSchema,
  adminProviderTabSchema,
  adminUserSortSchema,
  adminUserStatusFilterSchema,
  adminUserTypeSchema,
  reportStatusSchema,
  resolveReportInputSchema,
  setUserStatusInputSchema,
} from '../../schemas';
import type {
  ModerationAction,
  ModerationActionType,
  ProviderProfile,
  Report,
  User,
} from '../../types';
import {
  adminActivityLimit,
  buildAdminActivity,
  describeReportTarget,
  HIDDEN_MESSAGE,
  searchAdminProviders,
  buildAdminUserActivity,
  buildAdminUserDetails,
  searchAdminUsers,
} from '../../utils/adminViews';
import type { MockDb } from '../db';
import { toPublicUser } from '../mappers';
import { apiError, currentUser, invalidInput } from './http';

/**
 * Administration minimale (lot 8) : profils à valider (A2), signalements (A3),
 * utilisateurs (A4). Chaque décision est inscrite au journal `moderationActions`.
 */
export function adminHandlers(db: MockDb) {
  /** Seuls les comptes « admin » passent ; sinon 401 ou 403. */
  function requireAdmin(request: Request): User | Response {
    const user = currentUser(db, request);
    if (!user) return apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.');
    if (!user.isAdmin) return apiError(403, 'forbidden', 'Réservé aux admins.');
    return user;
  }

  function log(
    admin: User,
    action: ModerationActionType,
    targetType: ModerationAction['targetType'],
    targetId: string,
    note?: string,
  ) {
    db.data.moderationActions.push({
      id: db.newId('mod'),
      adminId: admin.id,
      action,
      targetType,
      targetId,
      ...(note && { note }),
      createdAt: db.now().toISOString(),
    });
  }

  function refreshRating(providerId: string) {
    const provider = db.data.providers.find((p) => p.id === providerId);
    if (provider) {
      Object.assign(
        provider,
        computeProviderRating(db.data.reviews.filter((r) => r.providerId === providerId)),
      );
    }
  }

  /**
   * Suspendre (ou bannir) un compte : le compte ne peut plus se connecter, et
   * son profil prestataire publié sort de la recherche. Réactiver fait l'inverse.
   */
  function applyUserStatus(user: User, status: User['status']) {
    const at = db.now().toISOString();
    Object.assign(user, { status, updatedAt: at });
    const provider = db.data.providers.find((p) => p.userId === user.id);
    if (!provider) return;
    const next = status === 'active' ? 'published' : 'suspended';
    if (canChangeProviderStatus(provider.status, next)) {
      Object.assign(provider, { status: next, updatedAt: at });
    }
  }

  const describeTarget = (report: Pick<Report, 'targetType' | 'targetId'>) =>
    describeReportTarget(db.data, report);

  /** « Masquer le contenu » selon le type : avis masqué, message remplacé, photo retirée, profil suspendu. */
  function hideContent(admin: User, report: Report) {
    const { data } = db;
    const at = db.now().toISOString();
    switch (report.targetType) {
      case 'review': {
        const review = data.reviews.find((r) => r.id === report.targetId);
        if (review) {
          Object.assign(review, { status: 'hidden', updatedAt: at });
          // Règle n° 8 : un avis masqué sort du calcul de la note.
          refreshRating(review.providerId);
        }
        break;
      }
      case 'message': {
        const message = data.messages.find((m) => m.id === report.targetId);
        if (message) Object.assign(message, { body: HIDDEN_MESSAGE, updatedAt: at });
        break;
      }
      case 'media':
        data.media = data.media.filter((m) => m.id !== report.targetId);
        break;
      case 'provider': {
        const provider = data.providers.find((p) => p.id === report.targetId);
        if (provider && canChangeProviderStatus(provider.status, 'suspended')) {
          Object.assign(provider, { status: 'suspended', updatedAt: at });
        }
        break;
      }
      case 'user': {
        const user = data.users.find((u) => u.id === report.targetId);
        if (user) applyUserStatus(user, 'suspended');
        break;
      }
    }
    log(admin, 'hide_content', report.targetType, report.targetId, report.details);
  }

  return [
    http.get('*/api/admin/activity', async ({ request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const asked = new URL(request.url).searchParams.get('limit');
      const limit = adminActivityLimit(asked === null ? undefined : Number(asked));
      return HttpResponse.json(buildAdminActivity(db.data).slice(0, limit));
    }),

    http.get('*/api/admin/overview', async ({ request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const { providers, reports, users } = db.data;
      return HttpResponse.json({
        providersToReview: providers.filter((p) => p.status === 'pending_review').length,
        openReports: reports.filter((r) => r.status === 'open').length,
        publishedProviders: providers.filter((p) => p.status === 'published').length,
        users: users.filter((u) => u.status !== 'deleted').length,
      });
    }),

    http.get('*/api/admin/providers/to-review', async ({ request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      return HttpResponse.json(
        db.data.providers
          .filter((p) => p.status === 'pending_review')
          .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)),
      );
    }),

    // A2 bis : la page « Prestataires ». Un onglet ou un tri inconnu revient à la valeur par défaut.
    http.get('*/api/admin/providers', async ({ request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const params = new URL(request.url).searchParams;
      const tab = adminProviderTabSchema.safeParse(params.get('tab'));
      const sort = adminProviderSortSchema.safeParse(params.get('sort'));
      const page = Number(params.get('page') ?? 1);
      return HttpResponse.json(
        searchAdminProviders(db.data, {
          ...(tab.success && { tab: tab.data }),
          ...(sort.success && { sort: sort.data }),
          q: params.get('q') ?? undefined,
          categoryId: params.get('categoryId') ?? undefined,
          page: Number.isFinite(page) ? page : 1,
        }),
      );
    }),

    http.get('*/api/admin/providers/:providerId', async ({ params, request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const provider = db.data.providers.find((p) => p.id === params.providerId);
      if (!provider) return apiError(404, 'provider_not_found', 'Prestataire introuvable.');
      return HttpResponse.json({
        profile: provider,
        offerings: db.data.offerings.filter((o) => o.providerId === provider.id),
        media: db.data.media
          .filter((m) => m.providerId === provider.id)
          .sort((a, b) => a.order - b.order),
        owner: db.data.users.find((u) => u.id === provider.userId)!,
        history: db.data.moderationActions
          .filter((a) => a.targetType === 'provider' && a.targetId === provider.id)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      });
    }),

    // A2 bis : dépublier (avec motif), remettre en ligne, donner ou retirer le badge « Pro vérifié ».
    http.post('*/api/admin/providers/:providerId/actions', async ({ params, request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const provider = db.data.providers.find((p) => p.id === params.providerId);
      if (!provider) return apiError(404, 'provider_not_found', 'Prestataire introuvable.');
      const parsed = adminProviderActionInputSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!parsed.success) return invalidInput(parsed.error);
      const input = parsed.data;
      const at = db.now().toISOString();

      if (input.action === 'unpublish') {
        if (provider.status !== 'published') {
          return apiError(409, 'invalid_status', 'Ce prestataire n’est pas en ligne.');
        }
        db.update(() => {
          Object.assign(provider, {
            status: 'suspended',
            rejectionReason: input.reason,
            updatedAt: at,
          });
          log(admin, 'unpublish_profile', 'provider', provider.id, input.reason);
        });
      } else if (input.action === 'republish') {
        if (provider.status !== 'suspended') {
          return apiError(409, 'invalid_status', 'Ce prestataire n’est pas dépublié.');
        }
        const owner = db.data.users.find((u) => u.id === provider.userId);
        if (owner?.status !== 'active') {
          return apiError(
            409,
            'account_not_active',
            'Le compte de ce prestataire est suspendu : réactive-le d’abord.',
          );
        }
        db.update(() => {
          Object.assign(provider, { status: 'published', updatedAt: at });
          delete provider.rejectionReason;
          log(admin, 'republish_profile', 'provider', provider.id);
        });
      } else {
        if (input.isProVerified && !provider.siret) {
          return apiError(422, 'siret_required', 'Pas de SIRET : impossible de donner le badge.');
        }
        db.update(() => {
          Object.assign(provider, { isProVerified: input.isProVerified, updatedAt: at });
          log(admin, input.isProVerified ? 'verify_pro' : 'unverify_pro', 'provider', provider.id);
        });
      }
      return HttpResponse.json(provider);
    }),

    // A2 : valider, demander des corrections ou refuser (avec motif).
    http.post('*/api/admin/providers/:providerId/moderate', async ({ params, request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const provider = db.data.providers.find((p) => p.id === params.providerId);
      if (!provider) return apiError(404, 'provider_not_found', 'Prestataire introuvable.');
      const parsed = moderateProviderInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return invalidInput(parsed.error);

      const decision = parsed.data;
      const next: ProviderProfile['status'] =
        decision.decision === 'validate'
          ? 'published'
          : decision.decision === 'request_changes'
            ? 'changes_requested'
            : 'rejected';
      if (!canChangeProviderStatus(provider.status, next)) {
        return apiError(409, 'invalid_status', 'Ce profil n’est pas en attente de validation.');
      }

      db.update(() => {
        const at = db.now().toISOString();
        Object.assign(provider, { status: next, updatedAt: at });
        if (decision.decision === 'validate') {
          provider.isProVerified = decision.isProVerified && provider.siret !== undefined;
          delete provider.rejectionReason;
          log(admin, 'validate_profile', 'provider', provider.id);
        } else {
          provider.rejectionReason = decision.reason;
          log(
            admin,
            decision.decision === 'request_changes' ? 'request_changes' : 'reject_profile',
            'provider',
            provider.id,
            decision.reason,
          );
        }
      });
      return HttpResponse.json(provider);
    }),

    http.get('*/api/admin/reports', async ({ request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const status = reportStatusSchema.safeParse(new URL(request.url).searchParams.get('status'));
      const reports = db.data.reports
        .filter((r) => !status.success || r.status === status.data)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((report) => {
          const reporter = db.data.users.find((u) => u.id === report.reporterId)!;
          return { ...report, reporter: toPublicUser(reporter), target: describeTarget(report) };
        });
      return HttpResponse.json(reports);
    }),

    // A3 : classer sans suite, masquer le contenu ou suspendre son auteur.
    http.post('*/api/admin/reports/:reportId/resolve', async ({ params, request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const report = db.data.reports.find((r) => r.id === params.reportId);
      if (!report) return apiError(404, 'report_not_found', 'Signalement introuvable.');
      if (report.status !== 'open') {
        return apiError(409, 'already_resolved', 'Ce signalement est déjà traité.');
      }
      const parsed = resolveReportInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return invalidInput(parsed.error);
      const { outcome, note, hideContent: alsoHide } = parsed.data;

      const ownerId = describeTarget(report).ownerId;
      const owner = ownerId && db.data.users.find((u) => u.id === ownerId);
      if (outcome === 'suspend_user' && !owner) {
        return apiError(422, 'no_owner', 'Aucun compte à suspendre pour ce signalement.');
      }
      if (outcome === 'warn_user' && !owner) {
        return apiError(422, 'no_owner', 'Aucun compte à avertir pour ce signalement.');
      }
      if (outcome === 'suspend_user' && owner && owner.isAdmin) {
        return apiError(422, 'cannot_suspend_admin', 'On ne suspend pas un compte admin.');
      }
      if (outcome === 'warn_user' && owner && owner.isAdmin) {
        return apiError(422, 'cannot_warn_admin', 'On n’avertit pas un compte admin.');
      }

      db.update(() => {
        const at = db.now().toISOString();
        if (outcome === 'dismiss') {
          log(admin, 'dismiss_report', 'report', report.id, note);
        } else if (outcome === 'hide_content') {
          hideContent(admin, report);
        } else if (outcome === 'warn_user' && owner) {
          // A3 bis : le message est lu par la personne à sa prochaine visite, et inscrit au journal.
          if (alsoHide) hideContent(admin, report);
          db.data.userWarnings.push({
            id: db.newId('warn'),
            userId: owner.id,
            message: note!,
            createdAt: at,
          });
          log(admin, 'warn_user', 'user', owner.id, note);
        } else if (owner) {
          applyUserStatus(owner, 'suspended');
          log(admin, 'suspend_user', 'user', owner.id, note ?? report.details);
        }
        Object.assign(report, {
          status: outcome === 'dismiss' ? 'dismissed' : 'resolved',
          updatedAt: at,
        });
      });
      return HttpResponse.json(report);
    }),

    http.get('*/api/admin/users', async ({ request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const url = new URL(request.url);
      return HttpResponse.json(
        searchAdminUsers(
          { users: db.data.users, providers: db.data.providers },
          {
            type: adminUserTypeSchema.catch('all').parse(url.searchParams.get('type') ?? undefined),
            status: adminUserStatusFilterSchema
              .optional()
              .catch(undefined)
              .parse(url.searchParams.get('status') ?? undefined),
            sort: adminUserSortSchema
              .catch('recent')
              .parse(url.searchParams.get('sort') ?? undefined),
            q: url.searchParams.get('q') ?? undefined,
            page: Number(url.searchParams.get('page')) || 1,
          },
        ),
      );
    }),

    // A4 bis : la fiche d'un compte.
    http.get('*/api/admin/users/:userId', async ({ params, request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const userId = String(params.userId);
      const details = buildAdminUserDetails(
        db.data,
        userId,
        buildAdminUserActivity(db.data, userId),
      );
      if (!details) return apiError(404, 'user_not_found', 'Utilisateur introuvable.');
      return HttpResponse.json(details);
    }),

    // A4 : suspendre, bannir ou réactiver un compte (avec motif).
    http.post('*/api/admin/users/:userId/status', async ({ params, request }) => {
      await delay();
      const admin = requireAdmin(request);
      if (admin instanceof Response) return admin;
      const user = db.data.users.find((u) => u.id === params.userId && u.status !== 'deleted');
      if (!user) return apiError(404, 'user_not_found', 'Utilisateur introuvable.');
      const parsed = setUserStatusInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return invalidInput(parsed.error);
      if (user.id === admin.id || user.isAdmin) {
        return apiError(422, 'cannot_suspend_admin', 'On ne change pas le statut d’un admin ici.');
      }
      const { status, note } = parsed.data;
      if (status === user.status) return HttpResponse.json(user);

      db.update(() => {
        applyUserStatus(user, status);
        const action: ModerationActionType =
          status === 'active'
            ? 'reactivate_user'
            : status === 'banned'
              ? 'ban_user'
              : 'suspend_user';
        log(admin, action, 'user', user.id, note);
      });
      return HttpResponse.json(user);
    }),
  ];
}
