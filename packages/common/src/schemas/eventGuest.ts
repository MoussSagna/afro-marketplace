import { z } from 'zod';
import { idSchema, text, timestamps } from './common';

/**
 * La liste d'invités d'un événement (onglet « Invités », V1, 17/12/2026).
 *
 * Un invité appartient à UN événement ; seul l'organisateur (le client qui a créé l'événement) le voit
 * et le modifie. Pour l'instant, c'est l'organisateur qui note la réponse de chaque invité : rien n'est
 * envoyé aux invités. Plus tard (lien d'invitation, relances), on ajoutera à côté une table des
 * invitations envoyées et la date de réponse, sans changer ce modèle.
 *
 * Trois nombres à ne pas confondre (voir `summarizeEventGuests`) :
 * - les invités enregistrés : une ligne par invité ;
 * - les personnes attendues : chaque invité confirmé compte pour 1 + ses accompagnants + ses enfants ;
 * - les invités prévus : `event.guestCount`, saisi à la création de l'événement, qui ne bouge pas.
 */

/** Les messages d'erreur du formulaire d'invité (tutoiement, comme tous les schémas). */
export const eventGuestMessages = {
  firstNameRequired: 'Indique le prénom de l’invité',
  lastNameRequired: 'Indique le nom de l’invité',
  emailInvalid: 'Cette adresse e-mail n’est pas valide',
  phoneInvalid: 'Ce numéro de téléphone n’est pas valide',
  countRange: 'Entre 0 et 20',
  selectionRequired: 'Sélectionne au moins un invité',
} as const;

/** La limite d'accompagnants et d'enfants par invité (garde-fou contre une faute de frappe). */
export const EVENT_GUEST_PARTY_MAX = 20;

/** Le nombre maximal d'invités sur un événement (comme `guestCount`, 5 000). */
export const EVENT_GUESTS_MAX = 5000;

/**
 * La réponse d'un invité : en attente (par défaut), confirmé, décliné.
 * Les noms affichés sont dans `i18n/valeurs.ts` (`eventGuestStatuses`).
 */
export const eventGuestStatusSchema = z.enum(['pending', 'confirmed', 'declined']);

/** Un champ facultatif : une saisie vide (« » ou des espaces) compte comme absente. */
function optionalText<S extends z.ZodType<string | undefined>>(schema: S) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }, schema.optional());
}

/**
 * Le téléphone d'un invité : français (06 12 34 56 78) ou international (+221 77 123 45 67), car des
 * invités vivent souvent à l'étranger. Chiffres, espaces, points, tirets, un « + » au début ; 6 à 15 chiffres.
 */
export const eventGuestPhoneSchema = z
  .string()
  .regex(/^\+?[\d\s.-]+$/, eventGuestMessages.phoneInvalid)
  .refine((value) => {
    const digits = value.replace(/\D/g, '').length;
    return digits >= 6 && digits <= 15;
  }, eventGuestMessages.phoneInvalid);

const partyCountSchema = z
  .number({ error: eventGuestMessages.countRange })
  .int(eventGuestMessages.countRange)
  .min(0, eventGuestMessages.countRange)
  .max(EVENT_GUEST_PARTY_MAX, eventGuestMessages.countRange);

/** Ajouter ou modifier un invité (formulaire et API). */
export const eventGuestInputSchema = z.object({
  firstName: text(1, 60, eventGuestMessages.firstNameRequired),
  lastName: text(1, 60, eventGuestMessages.lastNameRequired),
  email: optionalText(z.email(eventGuestMessages.emailInvalid).max(254)),
  phone: optionalText(eventGuestPhoneSchema),
  /** Famille, amis, collègues… Texte libre ; les groupes existants sont proposés à la saisie. */
  group: optionalText(z.string().max(40, '40 caractères maximum')),
  companions: partyCountSchema.default(0),
  children: partyCountSchema.default(0),
  /** Restrictions alimentaires ou commentaire. */
  notes: optionalText(z.string().max(280, '280 caractères maximum')),
  status: eventGuestStatusSchema.default('pending'),
});

export const eventGuestSchema = z.object({
  id: idSchema,
  eventId: idSchema,
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().optional(),
  phone: z.string().optional(),
  status: eventGuestStatusSchema,
  group: z.string().optional(),
  companions: z.number().int().nonnegative(),
  children: z.number().int().nonnegative(),
  notes: z.string().optional(),
  ...timestamps,
});

/** Une action sur plusieurs invités (sélection multiple) : leurs identifiants, sans doublon. */
const guestIdsSchema = z
  .array(idSchema, { error: eventGuestMessages.selectionRequired })
  .min(1, eventGuestMessages.selectionRequired)
  .max(EVENT_GUESTS_MAX)
  .transform((ids) => [...new Set(ids)]);

/** Changer la réponse d'un ou plusieurs invités. */
export const setEventGuestsStatusInputSchema = z.object({
  guestIds: guestIdsSchema,
  status: eventGuestStatusSchema,
});

/** Supprimer un ou plusieurs invités. */
export const deleteEventGuestsInputSchema = z.object({ guestIds: guestIdsSchema });

/** Le nombre maximal de lignes d'un import CSV (fichier de 1 000 lignes au plus). */
export const EVENT_GUEST_IMPORT_MAX = 1000;

/**
 * Une ligne d'import : comme le formulaire, mais la réponse, les accompagnants et les enfants peuvent
 * manquer (colonne absente du fichier). À l'ajout, ils prennent leur valeur par défaut ; à la mise à
 * jour d'un invité existant, ils gardent la sienne.
 */
export const eventGuestImportRowSchema = eventGuestInputSchema.extend({
  companions: partyCountSchema.optional(),
  children: partyCountSchema.optional(),
  status: eventGuestStatusSchema.optional(),
});

/**
 * Ce que l'on fait d'une ligne dont l'e-mail ou le téléphone est déjà celui d'un invité : l'ignorer
 * (par défaut) ou mettre à jour cet invité avec les colonnes remplies de la ligne.
 */
export const eventGuestImportDuplicatesSchema = z.enum(['skip', 'update']);

/** Importer des invités en une fois (tout ou rien). */
export const importEventGuestsInputSchema = z.object({
  guests: z.array(eventGuestImportRowSchema).min(1).max(EVENT_GUEST_IMPORT_MAX),
  duplicates: eventGuestImportDuplicatesSchema.default('skip'),
});

/** Pourquoi une ligne n'a pas été importée : doublon d'un invité, d'une ligne précédente, ou les deux. */
export const eventGuestImportSkipReasonSchema = z.enum(['existing', 'file', 'conflict']);

/** Le bilan d'un import : invités ajoutés, mis à jour, et lignes ignorées (numérotées à partir de 0). */
export const eventGuestImportResultSchema = z.object({
  added: z.array(eventGuestSchema),
  updated: z.array(eventGuestSchema),
  skipped: z.array(
    z.object({ row: z.number().int().nonnegative(), reason: eventGuestImportSkipReasonSchema }),
  ),
});

/** Les chiffres de l'onglet « Invités », calculés (jamais stockés). */
export const eventGuestSummarySchema = z.object({
  /** Invités enregistrés (lignes), par réponse. */
  guests: z.object({
    total: z.number().int().nonnegative(),
    pending: z.number().int().nonnegative(),
    confirmed: z.number().int().nonnegative(),
    declined: z.number().int().nonnegative(),
  }),
  /** Personnes (invité + accompagnants + enfants), par réponse. */
  people: z.object({
    total: z.number().int().nonnegative(),
    pending: z.number().int().nonnegative(),
    confirmed: z.number().int().nonnegative(),
    declined: z.number().int().nonnegative(),
  }),
  /** Personnes attendues : celles des invités confirmés. */
  expected: z.number().int().nonnegative(),
  /** Dont enfants (invités confirmés). */
  expectedChildren: z.number().int().nonnegative(),
});
