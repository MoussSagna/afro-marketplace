import { z } from 'zod';
import { bookingSchema } from './booking';
import { mediaSchema, offeringSchema } from './catalogue';
import {
  amountInCentsSchema,
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  paginated,
} from './common';
import { conversationSchema, messageSchema } from './messaging';
import {
  providerCardSchema,
  providerProfileSchema,
  providerStatusSchema,
  publicProviderProfileSchema,
} from './provider';
import { quoteSchema, quoteStatusSchema } from './quote';
import { eventTypeSchema, quoteRequestSchema, quoteRequestStatusSchema } from './quoteRequest';
import { reviewSchema } from './review';
import {
  eventCountsSchema,
  eventProviderSchema,
  eventProviderStatusSchema,
  eventSchema,
  eventStatusSchema,
} from './event';
import {
  moderationActionSchema,
  moderationActionTypeSchema,
  reportReasonSchema,
  reportSchema,
  reportStatusSchema,
} from './moderation';
import { publicUserSchema, userSchema, userStatusSchema } from './user';

/*
 * Les « vues » : des réponses de l'API qui assemblent plusieurs entités pour
 * un écran précis. Ça évite à l'écran d'enchaîner cinq appels.
 */

/** Une page de résultats de recherche (P2). */
export const providerSearchResultSchema = paginated(providerCardSchema);

/** Tout ce qu'il faut pour la page profil d'un prestataire (P5). */
export const providerDetailsSchema = z.object({
  profile: publicProviderProfileSchema,
  offerings: z.array(offeringSchema),
  media: z.array(mediaSchema),
});

/** Le profil du prestataire connecté, avec ses champs internes (onboarding, motif de refus…). */
export const myProviderDetailsSchema = providerDetailsSchema.extend({
  profile: providerProfileSchema,
});

/** Un avis accompagné de son auteur (prénom + initiale). */
export const reviewWithAuthorSchema = reviewSchema.extend({ author: publicUserSchema });

/** Une ligne des listes « Mes demandes » (C2) et « Demandes reçues » (S3). */
export const quoteRequestSummarySchema = z.object({
  request: quoteRequestSchema,
  provider: providerCardSchema,
  client: publicUserSchema,
  /** Le dernier devis envoyé, s'il y en a un. */
  latestQuote: quoteSchema.optional(),
  conversationId: idSchema,
});

/** Le détail d'une demande (C3) : tous les devis et la réservation éventuelle. */
export const quoteRequestDetailsSchema = quoteRequestSummarySchema.extend({
  quotes: z.array(quoteSchema),
  booking: bookingSchema.optional(),
});

/** Une ligne de la liste des conversations (C4 / S5). */
export const conversationSummarySchema = z.object({
  conversation: conversationSchema,
  /** L'autre personne de la conversation. */
  otherParticipant: publicUserSchema,
  /** Nom du prestataire concerné (« Saveurs de Dakar »). */
  providerName: z.string().min(1),
  lastMessage: messageSchema.optional(),
  /** Non-lus pour l'utilisateur connecté (au moins 1 s'il l'a marquée « non lue »). */
  unreadCount: z.number().int().nonnegative(),
  /** Archivée par l'utilisateur connecté (filtre « Archivées »). L'autre personne ne le voit pas. */
  archived: z.boolean(),
});

/** Une réservation avec ce qu'il faut pour l'afficher dans une liste. */
export const bookingSummarySchema = z.object({
  booking: bookingSchema,
  provider: providerCardSchema,
  client: publicUserSchema,
  /** L'avis laissé sur cette réservation, s'il existe (règle n° 6 : un seul). */
  review: reviewSchema.optional(),
});

/** Tableau de bord prestataire (S2) : 3 chiffres simples + les listes récentes. */
export const providerDashboardSchema = z.object({
  pendingRequestsCount: z.number().int().nonnegative(),
  upcomingBookingsCount: z.number().int().nonnegative(),
  ratingAverage: z.number().min(0).max(5),
  ratingCount: z.number().int().nonnegative(),
  recentRequests: z.array(quoteRequestSummarySchema),
  upcomingBookings: z.array(bookingSummarySchema),
});

/** Le format des erreurs renvoyées par l'API : un code stable + un message à afficher. */
export const apiErrorBodySchema = z.object({
  code: z.string(),
  message: z.string(),
});

// ------------------------------------------------------------ Administration (lot 8)

/** A1 : les chiffres de la vue d'ensemble admin. */
export const adminOverviewSchema = z.object({
  providersToReview: z.number().int().nonnegative(),
  openReports: z.number().int().nonnegative(),
  publishedProviders: z.number().int().nonnegative(),
  users: z.number().int().nonnegative(),
});

/**
 * A1 : un événement de l'activité récente, lu dans les vraies tables (comptes, profils,
 * signalements, journal de modération). Rien n'est inventé : pas de table « activité » à part.
 */
export const adminActivityItemSchema = z.object({
  /** Unique dans la liste (« user-…:created », « mod-12 »…). */
  id: z.string(),
  type: z.enum([
    /** Un compte client a été créé. */
    'account_created',
    /** Un profil prestataire a été créé (inscription prestataire). */
    'provider_created',
    /** Un profil a été envoyé en validation (il attend l'admin). */
    'provider_submitted',
    /** Un signalement a été fait. */
    'report_created',
    /** Une décision d'admin (journal de modération). */
    'moderation',
  ]),
  at: isoDateTimeSchema,
  /** Qui ou quoi est concerné : « Aïssatou N. », « Kompa Vibes Haïti », « Avis de Grace M. »… */
  subject: z.string(),
  /** Pour `moderation` : la décision prise. */
  action: moderationActionTypeSchema.optional(),
  /** Pour `report_created` : le motif. */
  reason: reportReasonSchema.optional(),
  /** La page d'admin à ouvrir pour en savoir plus, s'il y en a une. */
  href: z.string().optional(),
});

/** A2 : la fiche d'un profil à valider, avec son propriétaire et l'historique de modération. */
export const adminProviderDetailsSchema = myProviderDetailsSchema.extend({
  owner: userSchema,
  history: z.array(moderationActionSchema),
});

/**
 * A2 bis (17/12/2026) : la page « Prestataires » du back-office. Les onglets regroupent les statuts :
 * « closed » = refusés et suspendus, « all » = tous (brouillons compris).
 */
export const adminProviderTabSchema = z.enum([
  'to_review',
  'published',
  'paused',
  'changes_requested',
  'closed',
  'all',
]);

/** Le tri de la liste : plus récents (dernière mise à jour), nom (A → Z), meilleure note. */
export const adminProviderSortSchema = z.enum(['recent', 'name', 'rating']);

/** Une ligne de la liste : le profil et le compte qui le porte (nom, e-mail). */
export const adminProviderListItemSchema = z.object({
  profile: providerProfileSchema,
  owner: z.object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.email(),
    status: userStatusSchema,
  }),
});

/** La liste, paginée, avec le nombre de prestataires de chaque onglet (recherche et filtre appliqués). */
export const adminProviderListSchema = paginated(adminProviderListItemSchema).extend({
  counts: z.record(adminProviderTabSchema, z.number().int().nonnegative()),
});

/**
 * A4 bis (17/12/2026) : la page « Utilisateurs ». Les onglets : tous, clients, prestataires, admins (un admin
 * n'est compté que dans « Admins »).
 */
export const adminUserTypeSchema = z.enum(['all', 'client', 'provider', 'admin']);

/** Le filtre de statut : actifs, ou suspendus (suspendus et bannis). */
export const adminUserStatusFilterSchema = z.enum(['active', 'suspended']);

/** Le tri de la liste : plus récents (date d'inscription) ou nom (A → Z). */
export const adminUserSortSchema = z.enum(['recent', 'name']);

/** Une ligne de la liste : le compte, et le nom de sa fiche si c'est un prestataire. */
export const adminUserListItemSchema = userSchema.extend({
  providerDisplayName: z.string().optional(),
});

/** La liste, paginée, avec le nombre de comptes de chaque onglet (recherche et statut appliqués). */
export const adminUserListSchema = paginated(adminUserListItemSchema).extend({
  counts: z.record(adminUserTypeSchema, z.number().int().nonnegative()),
});

/**
 * A4 bis : l'activité d'un compte, lue par une fonction réservée aux admins (les admins ne lisent pas les
 * demandes, réservations et événements eux-mêmes) : des nombres et les 5 dernières lignes, sans message ni
 * adresse. Pour un prestataire, ce sont les demandes reçues et les réservations de sa fiche.
 */
export const adminUserActivitySchema = z.object({
  quoteRequestCount: z.number().int().nonnegative(),
  bookingCount: z.number().int().nonnegative(),
  eventCount: z.number().int().nonnegative(),
  /** Les 5 dernières demandes ; `counterpart` : le prestataire (client) ou le client (prestataire). */
  quoteRequests: z.array(
    z.object({
      id: idSchema,
      counterpart: z.string(),
      eventType: eventTypeSchema,
      eventDate: z.string(),
      eventCity: z.string(),
      guestCount: z.number().int().positive().optional(),
      status: quoteRequestStatusSchema,
      createdAt: isoDateTimeSchema,
    }),
  ),
  /** Les 5 derniers événements (clients), hors événements supprimés. */
  events: z.array(
    z.object({
      id: idSchema,
      name: z.string(),
      date: z.string(),
      city: z.string(),
      providerCount: z.number().int().nonnegative(),
    }),
  ),
});

/** Un signalement vu depuis la fiche d'un compte. */
const adminUserReportSchema = z.object({
  id: idSchema,
  reason: reportReasonSchema,
  status: reportStatusSchema,
  /** « Avis de Grace M. », « Profil Saveurs de Dakar »… */
  label: z.string(),
  createdAt: isoDateTimeSchema,
});

/** A4 bis : la fiche d'un compte (`/admin/utilisateurs/:id`). */
export const adminUserDetailsSchema = z.object({
  user: userSchema,
  /** Sa fiche, si c'est un prestataire. */
  provider: z
    .object({
      id: idSchema,
      displayName: z.string(),
      slug: z.string(),
      status: providerStatusSchema,
    })
    .optional(),
  /** Les avis laissés (client) ou reçus (prestataire), visibles ou masqués. */
  reviewCount: z.number().int().nonnegative(),
  activity: adminUserActivitySchema,
  reports: z.object({
    /** Ceux qu'il a faits. */
    filed: z.array(adminUserReportSchema),
    /** Ceux qui visent son compte, sa fiche, ses avis, ses messages ou ses photos. */
    against: z.array(adminUserReportSchema),
  }),
  /** Le journal : son compte et sa fiche, du plus récent au plus ancien. */
  history: z.array(moderationActionSchema.extend({ adminName: z.string() })),
});

/** A3 : un signalement, avec qui l'a fait et un aperçu de ce qui est signalé. */
export const adminReportSchema = reportSchema.extend({
  reporter: publicUserSchema,
  target: z.object({
    /** « Avis de Grace M. », « Profil Saveurs de Dakar »… */
    label: z.string(),
    /** Le texte signalé (avis, message), s'il y en a un. */
    excerpt: z.string().optional(),
    /** Le compte à suspendre si l'admin choisit « suspendre le compte ». */
    ownerId: idSchema.optional(),
    /** Son nom complet (« Moussa Diop »), pour le lien vers sa fiche. */
    ownerName: z.string().optional(),
    /** Combien d'avertissements il a déjà reçus (A3 bis, 17/12/2026). */
    ownerWarnings: z.number().int().nonnegative().optional(),
    /**
     * Où voir le contenu (A3, 17/12/2026) : le dossier du prestataire (profil, photo), sa fiche publique
     * (avis) ou la fiche du compte. Rien pour un message (l'admin ne lit pas les conversations).
     */
    href: z.string().optional(),
    /** Le contenu a déjà été masqué ou supprimé. */
    hidden: z.boolean(),
  }),
});

// ------------------------------------------------------------ Événements (planificateur)

/** « Mes événements » : un événement, son statut et ses compteurs, calculés. */
export const eventSummarySchema = z.object({
  event: eventSchema,
  status: eventStatusSchema,
  counts: eventCountsSchema,
  /** Les prestataires de l'événement (« Ajouter à un événement » sait s'il y est déjà). */
  providerIds: z.array(idSchema),
  /**
   * Le budget de la carte de « Mes événements », en centimes, calculé par `computeEventBudget` :
   * `total` = le budget exact (`null` sans budget), `committed` = devis acceptés et dépenses ajoutées à la main.
   * Le budget exact est privé : ce résumé n'existe que dans les vues du client (ses propres événements).
   */
  budget: z.object({
    total: amountInCentsSchema.nullable(),
    committed: amountInCentsSchema,
  }),
  /** La somme des dépenses ajoutées à la main (onglet « Budget »), déjà comprise dans `budget.committed`. */
  manualExpenses: amountInCentsSchema.default(0),
});

/** Le détail d'un événement : ses prestataires, chacun avec son statut calculé. */
export const eventDetailsSchema = eventSummarySchema.extend({
  providers: z.array(
    z.object({
      link: eventProviderSchema,
      status: eventProviderStatusSchema,
      provider: providerCardSchema,
      /**
       * Le dernier devis de la demande liée, pour le budget de l'événement (« engagé » = devis acceptés,
       * `computeEventBudget`) et pour comparer. Son statut tient compte de la date de validité : un devis
       * envoyé mais dépassé est « expired » (`effectiveQuoteStatus`), il ne compte plus nulle part.
       */
      latestQuote: z
        .object({
          totalAmount: amountInCentsSchema,
          status: quoteStatusSchema,
          validUntil: isoDateSchema,
        })
        .optional(),
    }),
  ),
});
