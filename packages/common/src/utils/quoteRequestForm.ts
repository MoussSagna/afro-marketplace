import { z } from 'zod';
import { postalCodeSchema } from '../schemas/common';
import {
  clientTypeSchema,
  createQuoteRequestInputSchema,
  eventTypeSchema,
  quoteRequestMessages as m,
} from '../schemas/quoteRequest';
import type { CreateQuoteRequestInput, RequestEventQuoteInput } from '../types';

/** Un champ nombre facultatif : vide = pas de valeur ; sinon un entier dans les bornes. */
const optionalInteger = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d+$/.test(value), m.wholeNumber)
    .refine(
      // Seulement si c'est bien un nombre : sinon le message précédent suffit.
      (value) => !/^\d+$/.test(value) || (Number(value) >= min && Number(value) <= max),
      message,
    );

/** Le budget maximum n'est pas sous le minimum (l'un des deux peut manquer). */
const budgetInOrder = ({ budgetMin, budgetMax }: { budgetMin: string; budgetMax: string }) =>
  budgetMin === '' || budgetMax === '' || Number(budgetMax) >= Number(budgetMin);
const budgetOrderError = { message: m.budgetOrder, path: ['budgetMax'] };

/**
 * Le formulaire C1, tel que l'utilisateur le remplit (site et app).
 *
 * Pourquoi un schéma à part de `createQuoteRequestInputSchema` ? Les champs
 * renvoient toujours du texte (« 150 », « » pour un champ vide) et le
 * budget se saisit en euros, alors que l'API attend des nombres et des
 * centimes. On valide la saisie ici, puis `toCreateQuoteRequestInput`
 * fait la conversion.
 */
export const quoteRequestFormSchema = z
  .object({
    clientType: clientTypeSchema,
    eventType: z.union([eventTypeSchema, z.literal('')]).refine((value) => value !== '', {
      message: m.eventTypeRequired,
    }),
    eventDate: z.iso.date({ error: m.eventDateRequired }),
    eventCity: z.string().trim().min(1, m.eventCityRequired).max(80),
    eventPostalCode: postalCodeSchema,
    guestCount: optionalInteger(1, 5000, m.guestRange),
    budgetMin: optionalInteger(0, 1_000_000, m.budgetInvalid),
    budgetMax: optionalInteger(0, 1_000_000, m.budgetInvalid),
    message: z.string().trim().min(20, m.messageTooShort).max(2000, '2000 caractères maximum'),
  })
  .refine(budgetInOrder, budgetOrderError);

export type QuoteRequestFormValues = z.input<typeof quoteRequestFormSchema>;

export const emptyQuoteRequestForm: QuoteRequestFormValues = {
  clientType: 'individual',
  eventType: '',
  eventDate: '',
  eventCity: '',
  eventPostalCode: '',
  guestCount: '',
  budgetMin: '',
  budgetMax: '',
  message: '',
};

const toNumber = (value: string) => (value.trim() === '' ? undefined : Number(value));
const eurosToCents = (value: string) => {
  const euros = toNumber(value);
  return euros === undefined ? undefined : euros * 100;
};

/** Convertit la saisie (texte, euros) en données pour l'API (nombres, centimes). */
export function toCreateQuoteRequestInput(
  values: QuoteRequestFormValues,
  ids: { providerId: string; offeringId?: string },
): CreateQuoteRequestInput {
  return createQuoteRequestInputSchema.parse({
    ...ids,
    clientType: values.clientType,
    eventType: values.eventType,
    eventDate: values.eventDate,
    eventCity: values.eventCity.trim(),
    eventPostalCode: values.eventPostalCode,
    guestCount: toNumber(values.guestCount),
    budgetMin: eurosToCents(values.budgetMin),
    budgetMax: eurosToCents(values.budgetMax),
    message: values.message.trim(),
  });
}

/** Ce qu'on change pour UNE demande liée à un événement (l'événement, lui, ne change pas). Budget en centimes. */
export type RequestAdjustment = Pick<
  RequestEventQuoteInput,
  'guestCount' | 'budgetMin' | 'budgetMax'
>;

/** « Ajuster pour ce prestataire » (site et app) : invités et budget, mêmes règles que le formulaire C1. */
export const requestAdjustmentFormSchema = z
  .object({
    guestCount: optionalInteger(1, 5000, m.guestRange),
    budgetMin: optionalInteger(0, 1_000_000, m.budgetInvalid),
    budgetMax: optionalInteger(0, 1_000_000, m.budgetInvalid),
  })
  .refine(budgetInOrder, budgetOrderError);

export type RequestAdjustmentFormValues = z.input<typeof requestAdjustmentFormSchema>;

const centsToEuros = (cents?: number) => (cents === undefined ? '' : String(cents / 100));

/** Les champs de départ : les invités de l'événement, et ce qu'on a déjà ajusté. */
export function adjustmentFormValues(
  eventGuestCount: number,
  current: RequestAdjustment,
): RequestAdjustmentFormValues {
  return {
    guestCount: String(current.guestCount ?? eventGuestCount),
    budgetMin: centsToEuros(current.budgetMin),
    budgetMax: centsToEuros(current.budgetMax),
  };
}

/** Seulement ce qui change : un champ vide, ou les invités de l'événement, n'ajuste rien. */
export function toRequestAdjustment(
  values: RequestAdjustmentFormValues,
  eventGuestCount: number,
): RequestAdjustment {
  const guestCount = toNumber(values.guestCount);
  const budgetMin = eurosToCents(values.budgetMin);
  const budgetMax = eurosToCents(values.budgetMax);
  return {
    ...(guestCount !== undefined && guestCount !== eventGuestCount && { guestCount }),
    ...(budgetMin !== undefined && { budgetMin }),
    ...(budgetMax !== undefined && { budgetMax }),
  };
}
