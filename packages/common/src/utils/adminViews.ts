import type {
  AdminActivityItem,
  AdminReport,
  Media,
  Message,
  ModerationAction,
  Paginated,
  ProviderProfile,
  Report,
  Review,
  User,
} from '../types';

/*
 * Les écrans d'admin (A1, A3, A4) assemblés à partir des données brutes. Fonctions pures,
 * partagées par le faux serveur et le client Supabase : les deux affichent exactement la même
 * chose (mêmes libellés, même tri, même pagination).
 */

/** Le texte qui remplace un message masqué par la modération. */
export const HIDDEN_MESSAGE = 'Message masqué par la modération.';
export const ADMIN_USERS_PAGE_SIZE = 20;
const ACTIVITY_LIMIT = { default: 10, max: 50 };

/** Ce qu'il faut connaître pour décrire un contenu signalé. */
export interface AdminTargetData {
  users: readonly User[];
  providers: readonly ProviderProfile[];
  reviews: readonly Review[];
  messages: readonly Message[];
  media: readonly Media[];
}

export interface AdminActivityData extends AdminTargetData {
  reports: readonly Report[];
  moderationActions: readonly ModerationAction[];
}

/** Le nombre d'éléments d'activité à renvoyer (10 par défaut, 50 au plus). */
export function adminActivityLimit(asked: number | undefined): number {
  return asked !== undefined && Number.isInteger(asked) && asked > 0
    ? Math.min(asked, ACTIVITY_LIMIT.max)
    : ACTIVITY_LIMIT.default;
}

/** Un nom court et discret : « Aïssatou N. » (le prénom seul si le nom n'est pas encore connu, « - »). */
export function adminDisplayName(users: readonly User[], userId: string): string {
  const user = users.find((u) => u.id === userId);
  if (!user) return 'Compte supprimé';
  const initial = /^\p{L}/u.test(user.lastName) ? ` ${user.lastName.charAt(0)}.` : '';
  return `${user.firstName}${initial}`;
}

/** Un aperçu lisible de ce qui est signalé (ou masqué), pour les écrans A1 et A3. */
export function describeReportTarget(
  data: AdminTargetData,
  report: Pick<Report, 'targetType' | 'targetId'>,
): AdminReport['target'] {
  const name = (userId: string) => adminDisplayName(data.users, userId);
  switch (report.targetType) {
    case 'review': {
      const review = data.reviews.find((r) => r.id === report.targetId);
      if (!review) return { label: 'Avis supprimé', hidden: true };
      const provider = data.providers.find((p) => p.id === review.providerId);
      return {
        label: `Avis de ${name(review.authorId)} sur ${provider?.displayName ?? '?'} (${review.rating}/5)`,
        excerpt: review.comment,
        ownerId: review.authorId,
        hidden: review.status === 'hidden',
      };
    }
    case 'message': {
      const message = data.messages.find((m) => m.id === report.targetId);
      if (!message) return { label: 'Message supprimé', hidden: true };
      return {
        label: `Message de ${name(message.senderId)}`,
        excerpt: message.body,
        ownerId: message.senderId,
        hidden: message.body === HIDDEN_MESSAGE,
      };
    }
    case 'provider': {
      const provider = data.providers.find((p) => p.id === report.targetId);
      if (!provider) return { label: 'Profil supprimé', hidden: true };
      return {
        label: `Profil ${provider.displayName}`,
        excerpt: provider.bio.slice(0, 280),
        ownerId: provider.userId,
        hidden: provider.status === 'suspended',
      };
    }
    case 'media': {
      const media = data.media.find((m) => m.id === report.targetId);
      const provider = media && data.providers.find((p) => p.id === media.providerId);
      if (!media) return { label: 'Photo supprimée', hidden: true };
      return {
        label: `Photo de ${provider?.displayName ?? '?'}`,
        excerpt: media.caption,
        ownerId: provider?.userId,
        hidden: false,
      };
    }
    case 'user': {
      const user = data.users.find((u) => u.id === report.targetId);
      return {
        label: user ? `Compte de ${name(user.id)}` : 'Compte supprimé',
        ownerId: user?.id,
        hidden: user ? user.status !== 'active' : true,
      };
    }
  }
}

/**
 * A1 : l'activité récente, reconstruite à partir des tables existantes (aucune donnée inventée) :
 * comptes et profils créés, profils envoyés en validation, signalements, décisions d'admin.
 * Du plus récent au plus ancien.
 */
export function buildAdminActivity(data: AdminActivityData): AdminActivityItem[] {
  const { users, providers, reports, moderationActions } = data;
  const name = (userId: string) => adminDisplayName(users, userId);
  const items: AdminActivityItem[] = [];
  const providerHref = (id: string) => `/admin/prestataires/${id}`;

  for (const user of users) {
    if (user.status === 'deleted') continue;
    const provider = providers.find((p) => p.userId === user.id);
    // Compte et profil créés au même moment = une seule inscription (prestataire).
    if (provider?.createdAt !== user.createdAt) {
      items.push({
        id: `${user.id}:created`,
        type: 'account_created',
        at: user.createdAt,
        subject: name(user.id),
        href: '/admin/utilisateurs',
      });
    }
  }
  for (const provider of providers) {
    const subject = provider.displayName || name(provider.userId);
    items.push({
      id: `${provider.id}:created`,
      type: 'provider_created',
      at: provider.createdAt,
      subject,
      href: providerHref(provider.id),
    });
    if (provider.status === 'pending_review') {
      // La date d'envoi en validation est la dernière mise à jour (comme sur l'écran A2).
      items.push({
        id: `${provider.id}:submitted`,
        type: 'provider_submitted',
        at: provider.updatedAt,
        subject,
        href: providerHref(provider.id),
      });
    }
  }
  for (const report of reports) {
    items.push({
      id: `${report.id}:created`,
      type: 'report_created',
      at: report.createdAt,
      subject: describeReportTarget(data, report).label,
      reason: report.reason,
      href: report.status === 'open' ? `/admin/signalements#${report.id}` : '/admin/signalements',
    });
  }
  for (const action of moderationActions) {
    const { targetType, targetId } = action;
    let subject: string;
    let href: string | undefined;
    if (targetType === 'provider') {
      subject = providers.find((p) => p.id === targetId)?.displayName ?? 'Profil supprimé';
      href = providerHref(targetId);
    } else if (targetType === 'user') {
      subject = name(targetId);
      href = '/admin/utilisateurs';
    } else if (targetType === 'report') {
      const report = reports.find((r) => r.id === targetId);
      subject = report ? describeReportTarget(data, report).label : 'Signalement supprimé';
      href = '/admin/signalements';
    } else {
      subject = describeReportTarget(data, { targetType, targetId }).label;
      href = '/admin/signalements';
    }
    items.push({
      id: action.id,
      type: 'moderation',
      at: action.createdAt,
      subject,
      action: action.action,
      href,
    });
  }
  // À égalité de date, on départage par type puis par libellé (même ordre partout).
  return items.sort(
    (a, b) =>
      b.at.localeCompare(a.at) ||
      a.type.localeCompare(b.type) ||
      a.subject.localeCompare(b.subject, 'fr'),
  );
}

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** A4 : les comptes (hors supprimés), recherche sans accents sur nom et email, triés par nom. */
export function searchAdminUsers(
  users: readonly User[],
  query: { q?: string; page?: number },
): Paginated<User> {
  const page = Math.max(1, Math.floor(query.page ?? 1) || 1);
  const q = plain((query.q ?? '').trim());
  const found = users
    .filter((u) => u.status !== 'deleted')
    .filter((u) => !q || plain(`${u.firstName} ${u.lastName} ${u.email}`).includes(q))
    .sort(
      (a, b) =>
        a.lastName.localeCompare(b.lastName, 'fr') ||
        a.firstName.localeCompare(b.firstName, 'fr') ||
        a.email.localeCompare(b.email),
    );
  return {
    items: found.slice((page - 1) * ADMIN_USERS_PAGE_SIZE, page * ADMIN_USERS_PAGE_SIZE),
    total: found.length,
    page,
    pageSize: ADMIN_USERS_PAGE_SIZE,
  };
}
