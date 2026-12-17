import type {
  AdminActivityItem,
  AdminProviderList,
  AdminProviderQuery,
  AdminProviderTab,
  AdminUserActivity,
  AdminUserDetails,
  AdminUserList,
  AdminUserQuery,
  AdminUserType,
  Booking,
  Category,
  EventProvider,
  PlannedEvent,
  QuoteRequest,
  AdminReport,
  Media,
  Message,
  ModerationAction,
  ProviderProfile,
  Report,
  Review,
  User,
} from '../types';
import { adminUserTypeSchema } from '../schemas/views';

/*
 * Les écrans d'admin (A1, A3, A4) assemblés à partir des données brutes. Fonctions pures,
 * partagées par le faux serveur et le client Supabase : les deux affichent exactement la même
 * chose (mêmes libellés, même tri, même pagination).
 */

/** Le texte qui remplace un message masqué par la modération. */
export const HIDDEN_MESSAGE = 'Message masqué par la modération.';
export const ADMIN_USERS_PAGE_SIZE = 20;
export const ADMIN_PROVIDERS_PAGE_SIZE = 20;
const ACTIVITY_LIMIT = { default: 10, max: 50 };

/** Ce qu'il faut connaître pour décrire un contenu signalé. */
export interface AdminTargetData {
  users: readonly User[];
  providers: readonly ProviderProfile[];
  reviews: readonly Review[];
  messages: readonly Message[];
  media: readonly Media[];
  /** Le journal : sert à compter les avertissements de l'auteur (facultatif). */
  moderationActions?: readonly ModerationAction[];
}

export interface AdminActivityData extends AdminTargetData {
  reports: readonly Report[];
  moderationActions: readonly ModerationAction[];
}

/** Combien d'avertissements (`warn_user`) un compte a reçus. */
export function countWarnings(actions: readonly ModerationAction[], userId: string): number {
  return actions.filter(
    (a) => a.action === 'warn_user' && a.targetType === 'user' && a.targetId === userId,
  ).length;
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
  const target = describeTarget(data, report);
  if (!target.ownerId) return target;
  const owner = data.users.find((u) => u.id === target.ownerId);
  if (!owner) return target;
  const ownerName =
    owner.lastName === '-' ? owner.firstName : `${owner.firstName} ${owner.lastName}`;
  return {
    ...target,
    ownerName,
    ...(data.moderationActions && {
      ownerWarnings: countWarnings(data.moderationActions, owner.id),
    }),
  };
}

function describeTarget(
  data: AdminTargetData,
  report: Pick<Report, 'targetType' | 'targetId'>,
): AdminReport['target'] {
  const name = (userId: string) => adminDisplayName(data.users, userId);
  const dossier = (providerId: string) => `/admin/prestataires/${providerId}`;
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
        ...(provider ? { href: `/prestataires/${provider.slug}` } : {}),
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
        href: dossier(provider.id),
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
        href: dossier(media.providerId),
      };
    }
    case 'user': {
      const user = data.users.find((u) => u.id === report.targetId);
      return {
        label: user ? `Compte de ${name(user.id)}` : 'Compte supprimé',
        ownerId: user?.id,
        hidden: user ? user.status !== 'active' : true,
        ...(user ? { href: `/admin/utilisateurs/${user.id}` } : {}),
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

const userType = (user: User): Exclude<AdminUserType, 'all'> =>
  user.isAdmin ? 'admin' : user.accountType;

/**
 * A4 bis : la page « Utilisateurs » (hors comptes supprimés). Recherche sans accents (nom, e-mail, ville, nom de
 * la fiche prestataire), filtre de statut (suspendus = suspendus et bannis), nombre par onglet (avec la
 * recherche et le statut), tri (plus récents par défaut) puis pagination.
 */
export function searchAdminUsers(
  data: {
    users: readonly User[];
    providers: readonly Pick<ProviderProfile, 'userId' | 'displayName'>[];
  },
  query: AdminUserQuery,
): AdminUserList {
  const type = query.type ?? 'all';
  const sort = query.sort ?? 'recent';
  const page = Math.max(1, Math.floor(query.page ?? 1) || 1);
  const q = plain((query.q ?? '').trim());
  const providerNames = new Map(data.providers.map((p) => [p.userId, p.displayName]));

  const matching = data.users
    .filter((u) => u.status !== 'deleted')
    .filter((u) =>
      !query.status
        ? true
        : query.status === 'active'
          ? u.status === 'active'
          : u.status !== 'active',
    )
    .filter(
      (u) =>
        !q ||
        plain(
          `${u.firstName} ${u.lastName} ${u.email} ${u.city ?? ''} ${providerNames.get(u.id) ?? ''}`,
        ).includes(q),
    );

  const counts = Object.fromEntries(
    adminUserTypeSchema.options.map((t) => [
      t,
      t === 'all' ? matching.length : matching.filter((u) => userType(u) === t).length,
    ]),
  ) as AdminUserList['counts'];

  const byName = (a: User, b: User) =>
    a.lastName.localeCompare(b.lastName, 'fr') ||
    a.firstName.localeCompare(b.firstName, 'fr') ||
    a.email.localeCompare(b.email);
  const found = matching
    .filter((u) => type === 'all' || userType(u) === type)
    .sort((a, b) =>
      sort === 'name' ? byName(a, b) : b.createdAt.localeCompare(a.createdAt) || byName(a, b),
    );

  return {
    items: found
      .slice((page - 1) * ADMIN_USERS_PAGE_SIZE, page * ADMIN_USERS_PAGE_SIZE)
      .map((user) => {
        const providerDisplayName = providerNames.get(user.id);
        return providerDisplayName ? { ...user, providerDisplayName } : user;
      }),
    total: found.length,
    page,
    pageSize: ADMIN_USERS_PAGE_SIZE,
    counts,
  };
}

/** Les statuts de chaque onglet de la page « Prestataires » (`all` : tous). */
const PROVIDER_TAB_STATUSES: Record<
  Exclude<AdminProviderTab, 'all'>,
  ProviderProfile['status'][]
> = {
  to_review: ['pending_review'],
  published: ['published'],
  paused: ['paused'],
  changes_requested: ['changes_requested'],
  closed: ['rejected', 'suspended'],
};

const inTab = (tab: AdminProviderTab, status: ProviderProfile['status']) =>
  tab === 'all' || PROVIDER_TAB_STATUSES[tab].includes(status);

/**
 * A2 bis : la page « Prestataires ». Recherche (nom commercial, ville, nom ou e-mail du compte, sans
 * accents), filtre par catégorie (un groupe garde ses sous-catégories), nombre par onglet (avec la recherche
 * et le filtre), tri puis pagination. À valider : les plus anciens d'abord (premier arrivé, premier servi).
 */
export function searchAdminProviders(
  data: {
    providers: readonly ProviderProfile[];
    users: readonly User[];
    categories: readonly Pick<Category, 'id' | 'parentId'>[];
  },
  query: AdminProviderQuery,
): AdminProviderList {
  const tab = query.tab ?? 'to_review';
  const sort = query.sort ?? 'recent';
  const page = Math.max(1, Math.floor(query.page ?? 1) || 1);
  const q = plain((query.q ?? '').trim());
  const usersById = new Map(data.users.map((u) => [u.id, u]));
  const wanted = query.categoryId
    ? new Set([
        query.categoryId,
        ...data.categories.filter((c) => c.parentId === query.categoryId).map((c) => c.id),
      ])
    : null;

  const matching = data.providers
    .map((profile) => ({ profile, user: usersById.get(profile.userId) }))
    .filter(({ profile, user }) => {
      if (wanted && !profile.categoryIds.some((id) => wanted.has(id))) return false;
      if (!q) return true;
      const owner = user ? `${user.firstName} ${user.lastName} ${user.email}` : '';
      return plain(
        `${profile.displayName} ${profile.city} ${profile.postalCode} ${owner}`,
      ).includes(q);
    });

  const counts = Object.fromEntries(
    (['to_review', 'published', 'paused', 'changes_requested', 'closed', 'all'] as const).map(
      (t) => [t, matching.filter(({ profile }) => inTab(t, profile.status)).length],
    ),
  ) as AdminProviderList['counts'];

  const byName = (a: ProviderProfile, b: ProviderProfile) =>
    a.displayName.localeCompare(b.displayName, 'fr');
  const found = matching
    .filter(({ profile }) => inTab(tab, profile.status))
    .sort(({ profile: a }, { profile: b }) => {
      if (sort === 'name') return byName(a, b);
      if (sort === 'rating')
        return b.ratingAverage - a.ratingAverage || b.ratingCount - a.ratingCount || byName(a, b);
      // « Plus récents » ; dans « À valider », les plus anciens d'abord.
      const order = tab === 'to_review' ? 1 : -1;
      return order * a.updatedAt.localeCompare(b.updatedAt) || byName(a, b);
    });

  return {
    items: found
      .slice((page - 1) * ADMIN_PROVIDERS_PAGE_SIZE, page * ADMIN_PROVIDERS_PAGE_SIZE)
      .map(({ profile, user }) => ({
        profile,
        owner: {
          firstName: user?.firstName ?? '',
          lastName: user?.lastName ?? '',
          email: user?.email ?? '',
          status: user?.status ?? 'active',
        },
      })),
    total: found.length,
    page,
    pageSize: ADMIN_PROVIDERS_PAGE_SIZE,
    counts,
  };
}

const ADMIN_USER_RECENT = 5;

/**
 * A4 bis : l'activité d'un compte (le faux serveur ; Supabase fait le même calcul en SQL, fonction
 * `admin_user_activity`). Ses demandes (envoyées, ou reçues par sa fiche), ses réservations et ses événements.
 */
export function buildAdminUserActivity(
  data: {
    users: readonly User[];
    providers: readonly ProviderProfile[];
    quoteRequests: readonly QuoteRequest[];
    bookings: readonly Booking[];
    events: readonly PlannedEvent[];
    eventProviders: readonly EventProvider[];
  },
  userId: string,
): AdminUserActivity {
  const providerIds = new Set(data.providers.filter((p) => p.userId === userId).map((p) => p.id));
  const mine = (row: { clientId: string; providerId: string }) =>
    row.clientId === userId || providerIds.has(row.providerId);
  const requests = data.quoteRequests
    .filter(mine)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  const events = data.events
    .filter((e) => e.clientId === userId && !e.deletedAt)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const fullName = (id: string) => {
    const user = data.users.find((u) => u.id === id);
    if (!user) return 'Compte supprimé';
    return user.lastName === '-' ? user.firstName : `${user.firstName} ${user.lastName}`;
  };
  return {
    quoteRequestCount: requests.length,
    bookingCount: data.bookings.filter(mine).length,
    eventCount: events.length,
    quoteRequests: requests.slice(0, ADMIN_USER_RECENT).map((r) => ({
      id: r.id,
      counterpart:
        r.clientId === userId
          ? (data.providers.find((p) => p.id === r.providerId)?.displayName ?? 'Profil supprimé')
          : fullName(r.clientId),
      eventType: r.eventType,
      eventDate: r.eventDate,
      eventCity: r.eventCity,
      ...(r.guestCount ? { guestCount: r.guestCount } : {}),
      status: r.status,
      createdAt: r.createdAt,
    })),
    events: events.slice(0, ADMIN_USER_RECENT).map((e) => ({
      id: e.id,
      name: e.name,
      date: e.date,
      city: e.city,
      providerCount: data.eventProviders.filter((ep) => ep.eventId === e.id).length,
    })),
  };
}

/**
 * A4 bis : la fiche d'un compte. `data.reviews` doit contenir ses avis (laissés ou reçus) et ceux qui sont
 * signalés ; l'activité vient de `buildAdminUserActivity` ou de la fonction SQL. `null` : compte inconnu.
 */
export function buildAdminUserDetails(
  data: AdminActivityData,
  userId: string,
  activity: AdminUserActivity,
): AdminUserDetails | null {
  const user = data.users.find((u) => u.id === userId);
  if (!user) return null;
  const provider = data.providers.find((p) => p.userId === userId);
  const toItem = (report: Report) => ({
    id: report.id,
    reason: report.reason,
    status: report.status,
    label: describeReportTarget(data, report).label,
    createdAt: report.createdAt,
  });
  const newestFirst = <T extends { createdAt: string; id: string }>(a: T, b: T) =>
    b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
  const reports = [...data.reports].sort(newestFirst);
  const adminName = (id: string) => {
    const admin = data.users.find((u) => u.id === id);
    return admin ? `${admin.firstName} ${admin.lastName}`.trim() : 'Compte supprimé';
  };
  return {
    user,
    ...(provider
      ? {
          provider: {
            id: provider.id,
            displayName: provider.displayName,
            slug: provider.slug,
            status: provider.status,
          },
        }
      : {}),
    reviewCount: data.reviews.filter(
      (r) => r.authorId === userId || (provider && r.providerId === provider.id),
    ).length,
    activity,
    reports: {
      filed: reports.filter((r) => r.reporterId === userId).map(toItem),
      against: reports.filter((r) => describeReportTarget(data, r).ownerId === userId).map(toItem),
    },
    history: data.moderationActions
      .filter(
        (a) =>
          (a.targetType === 'user' && a.targetId === userId) ||
          (provider !== undefined && a.targetType === 'provider' && a.targetId === provider.id),
      )
      .sort(newestFirst)
      .map((a) => ({ ...a, adminName: adminName(a.adminId) })),
  };
}
