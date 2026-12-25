import { z } from 'zod';
import {
  accountTypeSchema,
  bookingSchema,
  categorySchema,
  conversationSchema,
  conversationStateSchema,
  culturalOriginSchema,
  eventBudgetPostSchema,
  eventExpenseSchema,
  eventPaymentSchema,
  eventTaskSchema,
  eventGuestSchema,
  eventNeedSchema,
  eventProposalSchema,
  eventProviderSchema,
  eventSchema,
  mediaSchema,
  messageSchema,
  moderationActionSchema,
  offeringSchema,
  providerProfileSchema,
  pushDeviceInputSchema,
  quoteRequestSchema,
  quoteSchema,
  reportSchema,
  reviewSchema,
  unavailabilitySchema,
  userSchema,
  userWarningSchema,
} from '../schemas';

/**
 * Le contenu complet de la base mockée : une « table » (un tableau) par entité.
 * Le schéma sert à vérifier le seed dans les tests, et à relire sans risque
 * ce qui a été sauvegardé dans le localStorage.
 */
export const mockDataSchema = z.object({
  users: z.array(userSchema),
  providers: z.array(providerProfileSchema),
  categories: z.array(categorySchema),
  culturalOrigins: z.array(culturalOriginSchema),
  offerings: z.array(offeringSchema),
  media: z.array(mediaSchema),
  unavailabilities: z.array(unavailabilitySchema),
  quoteRequests: z.array(quoteRequestSchema),
  quotes: z.array(quoteSchema),
  bookings: z.array(bookingSchema),
  conversations: z.array(conversationSchema),
  messages: z.array(messageSchema),
  reviews: z.array(reviewSchema),
  reports: z.array(reportSchema),
  moderationActions: z.array(moderationActionSchema),
  /*
   * Connexion par email (lot M5), SIMULÉE : en démo, le mot de passe est gardé en clair
   * dans la base du téléphone ou du navigateur. Le vrai back-end (Supabase Auth) ne le fera jamais.
   * `.default([])` : une ancienne sauvegarde sans ces tables reste lisible.
   */
  credentials: z
    .array(z.object({ userId: z.string().min(1), email: z.string(), password: z.string() }))
    .default([]),
  /** Planificateur d'événements (27/11/2026). `.default([])` : une ancienne sauvegarde reste lisible. */
  events: z.array(eventSchema).default([]),
  eventProviders: z.array(eventProviderSchema).default([]),
  /** Invités des événements (17/12/2026). `.default([])` : une ancienne sauvegarde reste lisible. */
  eventGuests: z.array(eventGuestSchema).default([]),
  /** Budget détaillé (25/12/2026). `.default([])` : une ancienne sauvegarde reste lisible. */
  eventBudgetPosts: z.array(eventBudgetPostSchema.extend({ eventId: z.string() })).default([]),
  eventExpenses: z
    .array(eventExpenseSchema.omit({ payments: true }).extend({ eventId: z.string() }))
    .default([]),
  /** Un paiement porte sur une dépense OU sur une réservation. */
  eventPayments: z
    .array(
      eventPaymentSchema.extend({
        eventId: z.string(),
        expenseId: z.string().optional(),
        bookingId: z.string().optional(),
        createdAt: z.string(),
      }),
    )
    .default([]),
  /** Checklists commencées et leurs tâches (25/12/2026). `.default([])` : une ancienne sauvegarde reste lisible. */
  eventChecklists: z.array(z.object({ eventId: z.string(), createdAt: z.string() })).default([]),
  eventTasks: z.array(eventTaskSchema.extend({ eventId: z.string() })).default([]),
  /** Besoins publiés et propositions (24/12/2026). `.default([])` : une ancienne sauvegarde reste lisible. */
  eventNeeds: z.array(eventNeedSchema).default([]),
  eventProposals: z.array(eventProposalSchema).default([]),
  /** Favoris liés au compte (S10b). `.default([])` : une ancienne sauvegarde reste lisible. */
  favorites: z
    .array(z.object({ userId: z.string(), providerId: z.string(), createdAt: z.string() }))
    .default([]),
  /** Téléphones prévenus par notification push. `.default([])` : une ancienne sauvegarde reste lisible. */
  pushDevices: z.array(pushDeviceInputSchema.extend({ userId: z.string() })).default([]),
  /**
   * L'état d'une conversation pour CHAQUE participant (archivée, supprimée, marquée non lue).
   * `.default([])` : une ancienne sauvegarde reste lisible.
   */
  conversationStates: z.array(conversationStateSchema).default([]),
  /** Avertissements de l'équipe (A3 bis, 17/12/2026). `.default([])` : une ancienne sauvegarde reste lisible. */
  userWarnings: z.array(userWarningSchema).default([]),
  /** Inscriptions en attente du code de vérification. */
  pendingSignUps: z
    .array(
      z.object({
        email: z.string(),
        firstName: z.string(),
        /** Absent dans une sauvegarde d'avant le champ « Nom » (11/12/2026). */
        lastName: z.string().optional(),
        password: z.string(),
        accountType: accountTypeSchema.optional(),
        createdAt: z.string(),
      }),
    )
    .default([]),
});

export type MockData = z.infer<typeof mockDataSchema>;
