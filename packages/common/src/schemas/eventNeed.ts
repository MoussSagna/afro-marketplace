import { z } from 'zod';
import {
  amountInCentsSchema,
  idSchema,
  isoDateSchema,
  locationSchema,
  text,
  timestamps,
} from './common';
import { plannedEventTypeSchema } from './event';
import { providerCardSchema } from './provider';

/**
 * « Publier un besoin » (24/12/2026) : pour un de ses événements, le client publie ce qui lui manque
 * (« un DJ pour la soirée ») et les prestataires viennent se proposer.
 *
 * Trois objets à ne pas confondre :
 * - le BESOIN (`EventNeed`), que seul le client voit en entier ;
 * - l'OPPORTUNITÉ (`Opportunity`) : ce que le prestataire voit de ce besoin. Ni nom complet, ni
 *   code postal, ni nombre exact d'invités, ni budget de l'événement ;
 * - la PROPOSITION (`EventProposal`) : un message et un prix indicatif. Ce n'est PAS un devis.
 *
 * Un besoin n'est jamais public : seuls les prestataires concernés le voient (`canSeeNeed`).
 */

/** Les messages d'erreur des formulaires (tutoiement, comme tous les schémas). */
export const eventNeedMessages = {
  categoryRequired: 'Choisis ce que tu cherches',
  titleTooShort: 'Donne un titre à ton besoin (5 caractères minimum)',
  descriptionTooShort: 'Décris ton besoin (20 caractères minimum)',
  budgetInvalid: 'Montant invalide (ex. : 400)',
  budgetOrder: 'Le budget maximum doit dépasser le minimum',
  deadlineRequired: 'Choisis une date limite',
  deadlineRange: 'Choisis une date entre aujourd’hui et le jour de l’événement',
  proposalTooShort: 'Présente-toi en quelques mots (40 caractères minimum)',
} as const;

/** Besoins ouverts en même temps sur un événement. */
export const EVENT_NEEDS_OPEN_MAX = 10;
/** Propositions reçues par besoin : au-delà, le client serait noyé. */
export const NEED_PROPOSALS_MAX = 25;
/** Propositions envoyées par un prestataire dans une journée (contre les envois en masse). */
export const PROPOSALS_PER_DAY_MAX = 10;

/**
 * Ouvert (il reçoit des propositions, jusqu'à la date limite), fermé par le client, ou pourvu : le client a
 * accepté le devis d'un prestataire qui s'était proposé.
 */
export const eventNeedStatusSchema = z.enum(['open', 'closed', 'filled']);

/** Publier ou modifier un besoin (formulaire et API). */
export const eventNeedInputSchema = z
  .object({
    /** Une sous-catégorie (« DJ »), pas une famille (« Musique & animation »). */
    categoryId: z.string({ error: eventNeedMessages.categoryRequired }).min(1, {
      error: eventNeedMessages.categoryRequired,
    }),
    title: text(5, 80, eventNeedMessages.titleTooShort),
    description: text(20, 1000, eventNeedMessages.descriptionTooShort),
    budgetMin: amountInCentsSchema.optional(),
    budgetMax: amountInCentsSchema.optional(),
    /** Montrer le budget aux prestataires. */
    showBudget: z.boolean().default(true),
    /** Le dernier jour pour se proposer. */
    closesOn: z.iso.date({ error: eventNeedMessages.deadlineRequired, abort: true }),
    /**
     * Le centre de la ville de l'événement (`findCityCenter`), pour savoir quels prestataires se
     * déplacent jusque-là. Absent : on se rabat sur le département (`coversEvent`).
     */
    location: locationSchema.optional(),
  })
  .refine(
    (input) =>
      input.budgetMin === undefined ||
      input.budgetMax === undefined ||
      input.budgetMax >= input.budgetMin,
    { message: eventNeedMessages.budgetOrder, path: ['budgetMax'] },
  );

/** Un besoin, vu par le client qui l'a publié. */
export const eventNeedSchema = z.object({
  id: idSchema,
  eventId: idSchema,
  categoryId: idSchema,
  /** Titre et description : les coordonnées y sont déjà masquées. */
  title: z.string().min(1),
  description: z.string(),
  budgetMin: amountInCentsSchema.optional(),
  budgetMax: amountInCentsSchema.optional(),
  showBudget: z.boolean(),
  closesOn: isoDateSchema,
  location: locationSchema.optional(),
  status: eventNeedStatusSchema,
  ...timestamps,
});

/** Le besoin et le nombre de propositions à lire (ni déclinées, ni retirées). */
export const eventNeedSummarySchema = eventNeedSchema.extend({
  proposalCount: z.number().int().nonnegative(),
});

/** Envoyée, déclinée par le client, ou retirée par le prestataire. */
export const eventProposalStatusSchema = z.enum(['sent', 'declined', 'withdrawn']);

/** « Me proposer » : un message et, si le prestataire veut, un prix « à partir de ». */
export const eventProposalInputSchema = z.object({
  message: text(40, 1000, eventNeedMessages.proposalTooShort),
  priceFrom: amountInCentsSchema.optional(),
});

export const eventProposalSchema = z.object({
  id: idSchema,
  needId: idSchema,
  providerId: idSchema,
  message: z.string(),
  priceFrom: amountInCentsSchema.optional(),
  status: eventProposalStatusSchema,
  /** La demande de devis que le client lui a envoyée ensuite, pour cet événement. */
  quoteRequestId: idSchema.optional(),
  /** Le dernier envoi (une proposition retirée peut être renvoyée). */
  sentAt: z.iso.datetime(),
  ...timestamps,
});

/** Une proposition reçue, avec la carte du prestataire. */
export const receivedProposalSchema = z.object({
  proposal: eventProposalSchema,
  provider: providerCardSchema,
});

/** Le nombre d'invités montré aux prestataires : une fourchette, jamais le nombre exact. */
export const guestRangeSchema = z.enum(['up_to_50', '50_100', '100_200', '200_400', 'over_400']);

/** Un besoin, vu par un prestataire concerné. */
export const opportunitySchema = z.object({
  /** L'identifiant du besoin. */
  id: idSchema,
  categoryId: idSchema,
  title: z.string().min(1),
  description: z.string(),
  /** Absents si le client ne montre pas son budget (ou n'en a pas donné). */
  budgetMin: amountInCentsSchema.optional(),
  budgetMax: amountInCentsSchema.optional(),
  closesOn: isoDateSchema,
  eventType: plannedEventTypeSchema,
  eventDate: isoDateSchema,
  city: z.string().min(1),
  /** À vol d'oiseau, arrondie au km ; absente si un des deux lieux n'est pas connu. */
  distanceKm: z.number().int().nonnegative().optional(),
  guestRange: guestRangeSchema,
  /** « Aïssatou N. » */
  clientName: z.string().min(1),
  proposalCount: z.number().int().nonnegative(),
  /** On peut encore se proposer (besoin ouvert, date limite et événement pas passés). */
  isOpen: z.boolean(),
  /** Le client a trouvé son prestataire (moi ou un autre). */
  isFilled: z.boolean(),
  /** Ma proposition, sauf si je l'ai retirée. */
  myProposal: eventProposalSchema.optional(),
  createdAt: z.iso.datetime(),
});
