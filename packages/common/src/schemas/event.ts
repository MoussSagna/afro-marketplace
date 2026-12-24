import { z } from 'zod';
import {
  amountInCentsSchema,
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  postalCodeSchema,
  text,
  timestamps,
} from './common';
import { clientTypeSchema, quoteRequestMessages } from './quoteRequest';

/**
 * Le planificateur d'événements (page « Événements », 27/11/2026) : le client crée ses événements,
 * y ajoute des prestataires, leur envoie des demandes de devis et retient ceux qu'il veut.
 * Pas de réservation ni de paiement ici : « retenu » n'est pas « réservé ».
 */

/** Les messages d'erreur du formulaire d'événement (tutoiement, comme tous les schémas). */
export const eventMessages = {
  typeRequired: 'Choisis un type d’événement',
  nameTooShort: 'Donne un nom à ton événement (3 caractères minimum)',
  dateRequired: 'Choisis la date de l’événement',
  dateInPast: 'Choisis une date à venir',
  cityRequired: 'Indique la ville de l’événement',
  guestRange: 'Entre 1 et 5 000 invités',
  budgetAmountRange: 'Indique un budget entre 0 et 100 000 €',
  groupsRequired: 'Choisis au moins une prestation',
  groupsDuplicate: 'Chaque prestation ne peut être choisie qu’une fois',
} as const;

/**
 * Le type d'un événement planifié (étape 1 du formulaire). Distinct de `eventTypeSchema`
 * (demandes de devis) : « Soirée » et « Conférence » n'y existent pas ; `toQuoteEventType`
 * fait la correspondance au moment de demander un devis.
 */
export const plannedEventTypeSchema = z.enum([
  'wedding',
  'party',
  'baptism',
  'birthday',
  'conference',
  'other',
]);

/** Le budget indicatif, en fourchettes (facultatif). */
export const eventBudgetSchema = z.enum([
  'under_1000',
  '1000_3000',
  '3000_5000',
  '5000_10000',
  '10000_20000',
  'over_20000',
  'undecided',
]);

/** Le budget exact maximal : 100 000 €, en centimes. */
export const EVENT_BUDGET_AMOUNT_MAX = 10_000_000;

/**
 * Le budget exact, en centimes (ex. 1 500 000 = 15 000 €). PRIVÉ : seul le client le voit.
 * Les prestataires ne voient que la fourchette `budget`, déduite par `budgetRangeFromAmount`
 * (décision n° 58 de agents/questions-ouvertes.md).
 */
export const eventBudgetAmountSchema = z
  .number({ error: eventMessages.budgetAmountRange })
  .int(eventMessages.budgetAmountRange)
  .min(0, eventMessages.budgetAmountRange)
  .max(EVENT_BUDGET_AMOUNT_MAX, eventMessages.budgetAmountRange);

/**
 * Les prestations souhaitées : des identifiants de GROUPES du catalogue (les 8 familles, catégories
 * sans parent, les mêmes que `providerGroupId`). Au moins une, sans doublon. Que ce soient bien des
 * groupes, c'est le serveur qui le vérifie (il a le catalogue).
 */
export const eventDesiredGroupsSchema = z
  .array(idSchema, { error: eventMessages.groupsRequired })
  .min(1, eventMessages.groupsRequired)
  .refine((ids) => new Set(ids).size === ids.length, eventMessages.groupsDuplicate);

export const eventSchema = z.object({
  id: idSchema,
  clientId: idSchema,
  type: plannedEventTypeSchema,
  name: z.string().min(1),
  date: isoDateSchema,
  city: z.string().min(1),
  postalCode: postalCodeSchema,
  guestCount: z.number().int().positive(),
  /** La fourchette, celle que voient les prestataires (déduite du montant exact s'il y en a un). */
  budget: eventBudgetSchema.optional(),
  /** Le montant exact, privé ; `null` : « Je ne sais pas encore » (ou événement d'avant ce champ). */
  budgetAmount: eventBudgetAmountSchema.nullable().default(null),
  /** Les familles de prestataires souhaitées (vide pour un événement d'avant ce champ). */
  desiredGroups: z.array(idSchema).default([]),
  description: z.string(),
  /** Suppression « douce » : l'événement disparaît mais peut être restauré (« Annuler »). */
  deletedAt: isoDateTimeSchema.optional(),
  ...timestamps,
});

/**
 * Un prestataire ajouté à un événement. Son statut n'est PAS stocké : il se calcule à partir
 * de la demande de devis liée (voir `computeEventProviderStatus`), sauf « retenu », qui est un
 * choix du client.
 */
export const eventProviderSchema = z.object({
  id: idSchema,
  eventId: idSchema,
  providerId: idSchema,
  /** La demande de devis envoyée depuis l'événement, s'il y en a une. */
  quoteRequestId: idSchema.optional(),
  /** Le client a retenu ce prestataire (après avoir reçu son devis). */
  retained: z.boolean(),
  ...timestamps,
});

/**
 * Le statut d'un prestataire dans l'événement, calculé :
 * added (ajouté) → requested (devis demandé) → received (devis reçu) → retained (retenu).
 * booked : devis accepté ailleurs (réservation) ; closed : demande déclinée, expirée ou annulée.
 */
export const eventProviderStatusSchema = z.enum([
  'added',
  'requested',
  'received',
  'retained',
  'booked',
  'closed',
]);

/** Le statut d'un événement, calculé. */
export const eventStatusSchema = z.enum(['preparation', 'quotes', 'past']);

/**
 * La période d'un événement par rapport à aujourd'hui (`eventPeriod`) : à venir, en cours (le jour même),
 * passé. Indépendante du statut (préparation, devis), qui reste celui de l'app.
 */
export const eventPeriodSchema = z.enum(['upcoming', 'ongoing', 'past']);

/**
 * Formulaire de création et de modification.
 * - `budgetAmount` : absent = le client ne l'envoie pas (l'app mobile d'avant ce champ, qui envoie la
 *   fourchette `budget`) ; `null` = « Je ne sais pas encore ». Quand il est donné, le serveur en déduit
 *   `budget` (voir `resolveEventBudget`).
 * - `desiredGroups` : absent = création avec les groupes suggérés pour le type, modification sans
 *   changement (même raison : l'app mobile ne l'envoie pas encore).
 */
export const eventInputSchema = z.object({
  type: z.enum(plannedEventTypeSchema.options, { error: eventMessages.typeRequired }),
  name: text(3, 80, eventMessages.nameTooShort),
  date: z.iso.date({ error: eventMessages.dateRequired }),
  city: text(1, 80, eventMessages.cityRequired),
  postalCode: postalCodeSchema,
  guestCount: z
    .number({ error: eventMessages.guestRange })
    .int(eventMessages.guestRange)
    .min(1, eventMessages.guestRange)
    .max(5000, eventMessages.guestRange),
  budget: eventBudgetSchema.optional(),
  budgetAmount: eventBudgetAmountSchema.nullable().optional(),
  desiredGroups: eventDesiredGroupsSchema.optional(),
  description: text(0, 600, '').optional(),
});

/** Ajouter un prestataire à un événement. */
export const addEventProviderInputSchema = z.object({ providerId: idSchema });

/** Demander les devis en une fois (une demande par prestataire). */
export const requestEventQuotesInputSchema = z.object({
  providerIds: z.array(idSchema).min(1, 'Sélectionne au moins un prestataire'),
  message: text(0, 2000, '').optional(),
});

/**
 * Demander un devis à UN prestataire pour un de ses événements (page « Demander un devis », 20/12/2026).
 * Le serveur reprend de l'événement la date, la ville, le code postal et le type ; il ajoute le prestataire
 * à l'événement s'il n'y est pas encore. Invités et budget : ceux de l'événement (fourchette), sauf si on
 * les ajuste pour cette demande seulement (`guestCount`, `budgetMin`, `budgetMax`).
 */
export const requestEventQuoteInputSchema = z
  .object({
    providerId: idSchema,
    offeringId: idSchema.optional(),
    clientType: clientTypeSchema.default('individual'),
    message: text(20, 2000, quoteRequestMessages.messageTooShort),
    guestCount: z.number().int().min(1, quoteRequestMessages.guestRange).max(5000).optional(),
    budgetMin: amountInCentsSchema.optional(),
    budgetMax: amountInCentsSchema.optional(),
  })
  .refine(
    (input) =>
      input.budgetMin === undefined ||
      input.budgetMax === undefined ||
      input.budgetMax >= input.budgetMin,
    { message: quoteRequestMessages.budgetOrder, path: ['budgetMax'] },
  );

/** Retenir un prestataire, ou ne plus le retenir. */
export const setEventProviderRetainedInputSchema = z.object({ retained: z.boolean() });

export const eventCountsSchema = z.object({
  providers: z.number().int().nonnegative(),
  requested: z.number().int().nonnegative(),
  received: z.number().int().nonnegative(),
  retained: z.number().int().nonnegative(),
});

/** Le résultat d'un envoi groupé : ce qui est parti, ce qui a été refusé (et pourquoi). */
export const requestEventQuotesResultSchema = z.object({
  sent: z.array(z.object({ providerId: idSchema, quoteRequestId: idSchema })),
  failed: z.array(z.object({ providerId: idSchema, code: z.string(), message: z.string() })),
});
