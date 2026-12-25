import { z } from 'zod';
import { isValidNeedDeadline } from '../rules/eventNeed';
import {
  eventNeedInputSchema,
  eventNeedMessages,
  eventProposalInputSchema,
} from '../schemas/eventNeed';
import type { EventNeed, EventNeedInput, EventProposalInput } from '../types';
import { addDays } from './dates';
import { centsToEuros, eurosToCents } from './money';

/** Le délai proposé pour recevoir des propositions. */
const DEFAULT_DEADLINE_DAYS = 14;

/** Le formulaire « Publier un besoin », tel que le client le remplit (montants en texte, en euros). */
export interface NeedFormValues {
  categoryId: string;
  title: string;
  description: string;
  budgetMin: string;
  budgetMax: string;
  showBudget: boolean;
  closesOn: string;
}

/** Un montant facultatif : vide → absent, illisible → erreur sous le champ. */
const optionalEuros = z.string().transform((text, context) => {
  if (text.trim() === '') return undefined;
  const cents = eurosToCents(text);
  if (cents !== undefined) return cents;
  context.addIssue({ code: 'custom', message: eventNeedMessages.budgetInvalid });
  return z.NEVER;
});

/**
 * Vérifie le formulaire et le traduit pour l'API. La date limite va d'aujourd'hui au jour de
 * l'événement ; celle d'un besoin déjà publié (`savedDeadline`) peut rester, même passée.
 */
export function needFormSchema({
  today,
  eventDate,
  savedDeadline,
}: {
  today: string;
  eventDate: string;
  savedDeadline?: string;
}) {
  const { shape } = eventNeedInputSchema;
  return z
    .object({
      categoryId: shape.categoryId,
      title: shape.title,
      description: shape.description,
      budgetMin: optionalEuros,
      budgetMax: optionalEuros,
      showBudget: z.boolean(),
      closesOn: shape.closesOn.refine(
        (day) => day === savedDeadline || isValidNeedDeadline(day, eventDate, today),
        eventNeedMessages.deadlineRange,
      ),
    })
    .refine(
      ({ budgetMin, budgetMax }) =>
        budgetMin === undefined || budgetMax === undefined || budgetMax >= budgetMin,
      { message: eventNeedMessages.budgetOrder, path: ['budgetMax'] },
    ) satisfies z.ZodType<EventNeedInput, NeedFormValues>;
}

/** Les valeurs de départ : celles du besoin à modifier, sinon un formulaire vide. */
export function initialNeedForm({
  today,
  eventDate,
  categoryId = '',
  need,
}: {
  today: string;
  eventDate: string;
  categoryId?: string;
  need?: EventNeed;
}): NeedFormValues {
  const inTwoWeeks = addDays(today, DEFAULT_DEADLINE_DAYS);
  const euros = (cents: number | undefined) => (cents === undefined ? '' : centsToEuros(cents));
  return {
    categoryId: need?.categoryId ?? categoryId,
    title: need?.title ?? '',
    description: need?.description ?? '',
    budgetMin: euros(need?.budgetMin),
    budgetMax: euros(need?.budgetMax),
    showBudget: need?.showBudget ?? true,
    closesOn: need?.closesOn ?? (inTwoWeeks < eventDate ? inTwoWeeks : eventDate),
  };
}

/** Le formulaire « Me proposer », tel que le prestataire le remplit (prix en texte, en euros). */
export interface ProposalFormValues {
  message: string;
  priceFrom: string;
}

export const proposalFormSchema = z.object({
  message: eventProposalInputSchema.shape.message,
  priceFrom: optionalEuros,
}) satisfies z.ZodType<EventProposalInput, ProposalFormValues>;
