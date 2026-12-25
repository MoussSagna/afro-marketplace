import { z } from 'zod';
import { amountInCentsSchema, idSchema, isoDateSchema, text } from './common';
import { bookingStatusSchema } from './booking';
import { EVENT_BUDGET_AMOUNT_MAX } from './event';

/**
 * Le budget détaillé d'un événement (onglet « Budget », 25/12/2026) : postes, dépenses, paiements.
 *
 * Ce qui est ENREGISTRÉ : le montant prévu d'un poste, les dépenses ajoutées à la main, les paiements
 * notés par le client. Ce qui est CALCULÉ (`summarizeEventFinances`) : tout le reste. Une réservation
 * n'est donc jamais recopiée en dépense : on la lit, et si elle est annulée elle sort seule du budget.
 *
 * Tout est privé au client : les prestataires ne voient que la fourchette (décision n° 58).
 */

/** Les messages d'erreur des formulaires (tutoiement, comme tous les schémas). */
export const eventFinancesMessages = {
  labelRequired: 'Indique à quoi correspond cette dépense',
  amountRange: 'Indique un montant entre 0,01 et 100 000 €',
  plannedRange: 'Indique un montant entre 0 et 100 000 €',
  postLabelRequired: 'Donne un nom à ce poste',
  postDuplicate: 'Ce poste est déjà dans la liste',
  onePost: 'Choisis un seul poste',
  paidTooHigh: 'Le montant payé dépasse le montant de la dépense',
  dateRequired: 'Choisis une date',
  onePaymentTarget: 'Un paiement concerne une dépense ou une réservation',
} as const;

/** Garde-fous : des listes que l'on lit en entier. */
export const EVENT_BUDGET_POSTS_MAX = 30;
export const EVENT_EXPENSES_MAX = 200;
export const EVENT_PAYMENTS_MAX = 500;

/** Un montant saisi par le client : au moins 1 centime. */
const paidAmountSchema = z
  .number({ error: eventFinancesMessages.amountRange })
  .int(eventFinancesMessages.amountRange)
  .min(1, eventFinancesMessages.amountRange)
  .max(EVENT_BUDGET_AMOUNT_MAX, eventFinancesMessages.amountRange);

/** Le montant prévu d'un poste ; `null` = « je ne sais pas encore ». */
const plannedAmountSchema = z
  .number({ error: eventFinancesMessages.plannedRange })
  .int(eventFinancesMessages.plannedRange)
  .min(0, eventFinancesMessages.plannedRange)
  .max(EVENT_BUDGET_AMOUNT_MAX, eventFinancesMessages.plannedRange)
  .nullable();

/**
 * Un poste enregistré, de trois sortes :
 * - une famille du catalogue (`groupId`) ;
 * - un poste créé par le client (`label`) ;
 * - « Autre » (ni l'un ni l'autre).
 * Une famille souhaitée pour l'événement est affichée même sans être enregistrée.
 */
export const eventBudgetPostSchema = z.object({
  id: idSchema,
  groupId: idSchema.optional(),
  label: z.string().min(1).optional(),
  plannedAmount: plannedAmountSchema,
});

/** Un paiement noté par le client (le paiement lui-même se fait hors de Wenzee). */
export const eventPaymentMethodSchema = z.enum(['transfer', 'card', 'cash', 'other']);

export const eventPaymentSchema = z.object({
  id: idSchema,
  amount: amountInCentsSchema.positive(),
  paidOn: isoDateSchema,
  method: eventPaymentMethodSchema.optional(),
});

/** Une dépense ajoutée à la main. Sans `groupId` ni `postId` : poste « Autre ». */
export const eventExpenseSchema = z.object({
  id: idSchema,
  label: z.string().min(1),
  amount: amountInCentsSchema.positive(),
  groupId: idSchema.optional(),
  postId: idSchema.optional(),
  /** Quand le reste est à payer, si le client l'a noté. */
  dueOn: isoDateSchema.optional(),
  payments: z.array(eventPaymentSchema),
});

/** Une réservation d'un prestataire de l'événement : son montant est figé, seul le client note ce qu'il a payé. */
export const eventBudgetBookingSchema = z.object({
  id: idSchema,
  quoteRequestId: idSchema,
  providerId: idSchema,
  providerName: z.string().min(1),
  providerCategoryIds: z.array(idSchema),
  status: bookingStatusSchema,
  eventDate: isoDateSchema,
  totalAmount: amountInCentsSchema,
  depositAmount: amountInCentsSchema,
  payments: z.array(eventPaymentSchema),
});

/** Tout ce que l'onglet « Budget » lit en une fois ; chaque action renvoie la version à jour. */
export const eventFinancesSchema = z.object({
  posts: z.array(eventBudgetPostSchema),
  expenses: z.array(eventExpenseSchema),
  bookings: z.array(eventBudgetBookingSchema),
});

const eventBudgetPostInputSchema = z
  .object({
    /** Un poste déjà créé par le client : on garde son identifiant (ses dépenses y restent rangées). */
    id: idSchema.optional(),
    groupId: idSchema.optional(),
    label: text(1, 60, eventFinancesMessages.postLabelRequired).optional(),
    plannedAmount: plannedAmountSchema,
  })
  .refine((post) => !(post.groupId && post.label), eventFinancesMessages.onePost);

/** Ce qui rend un poste unique dans un événement. */
const postKey = (post: { groupId?: string; label?: string }) =>
  post.groupId ? `group:${post.groupId}` : `label:${(post.label ?? '').toLowerCase()}`;

/** « Répartir mon budget » : la liste COMPLÈTE des postes (un poste absent est retiré). */
export const saveEventBudgetPostsInputSchema = z.object({
  posts: z
    .array(eventBudgetPostInputSchema)
    .max(EVENT_BUDGET_POSTS_MAX, `${EVENT_BUDGET_POSTS_MAX} postes maximum`)
    .refine(
      (posts) => new Set(posts.map(postKey)).size === posts.length,
      eventFinancesMessages.postDuplicate,
    ),
});

const expenseFields = {
  label: text(1, 80, eventFinancesMessages.labelRequired),
  amount: paidAmountSchema,
  groupId: idSchema.optional(),
  postId: idSchema.optional(),
  dueOn: isoDateSchema.optional(),
};
const hasOnePost = (input: { groupId?: string; postId?: string }) =>
  !(input.groupId && input.postId);

/** Modifier une dépense ajoutée à la main (ses paiements ne changent pas). */
export const updateEventExpenseInputSchema = z
  .object(expenseFields)
  .refine(hasOnePost, { message: eventFinancesMessages.onePost, path: ['postId'] });

/** Ajouter une dépense, avec ce qui est déjà payé (rien, un acompte, ou tout). */
export const addEventExpenseInputSchema = z
  .object({
    ...expenseFields,
    paid: z.object({ amount: paidAmountSchema, paidOn: isoDateSchema }).optional(),
  })
  .refine(hasOnePost, { message: eventFinancesMessages.onePost, path: ['postId'] })
  .refine((input) => !input.paid || input.paid.amount <= input.amount, {
    message: eventFinancesMessages.paidTooHigh,
    path: ['paid', 'amount'],
  });

/** Noter un paiement, sur une dépense OU sur une réservation. */
export const addEventPaymentInputSchema = z
  .object({
    expenseId: idSchema.optional(),
    bookingId: idSchema.optional(),
    amount: paidAmountSchema,
    paidOn: z.iso.date({ error: eventFinancesMessages.dateRequired }),
    method: eventPaymentMethodSchema.optional(),
  })
  .refine((input) => !input.expenseId !== !input.bookingId, eventFinancesMessages.onePaymentTarget);
