import { z } from 'zod';
import { idSchema, text, timestamps } from './common';

/** Les messages d'erreur du compte (traduits via errorKeyOf, voir i18n/fr.ts). */
export const userMessages = {
  lastNameRequired: 'Indique ton nom',
  phoneInvalid: 'Numéro de téléphone invalide',
} as const;

/**
 * Le type de compte (V2-1a) : un compte est CLIENT ou PRESTATAIRE, jamais les deux.
 * Choisi à l'inscription, il ne change plus. L'accès admin (back-office) est à part : `isAdmin`.
 */
export const accountTypeSchema = z.enum(['client', 'provider']);
export const userStatusSchema = z.enum(['active', 'suspended', 'banned', 'deleted']);
export const authProviderSchema = z.enum(['email', 'google', 'apple']);

/** Pour un type de notification : par quels canaux prévenir l'utilisateur. */
const notificationChannelsSchema = z.object({
  email: z.boolean(),
  push: z.boolean(),
  sms: z.boolean(),
});

export const notificationPrefsSchema = z.object({
  /** Nouvelles demandes, nouveaux devis */
  quotes: notificationChannelsSchema,
  messages: notificationChannelsSchema,
  /** Confirmations, rappels avant l'événement, invitation à laisser un avis */
  bookings: notificationChannelsSchema,
  marketing: notificationChannelsSchema,
  /** Le rappel du lundi (checklist). Absent pour les comptes d'avant : lire avec `wantsChecklistReminder`. */
  checklist: notificationChannelsSchema.optional(),
});

/** Téléphone français : 06 12 34 56 78, 0612345678, +33 6 12 34 56 78… */
export const frenchPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/, userMessages.phoneInvalid);

/** Toute personne inscrite : un compte client ou un compte prestataire (admin à part). */
export const userSchema = z.object({
  id: idSchema,
  email: z.email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  /** Jamais montré aux autres utilisateurs avant une réservation. */
  phone: frenchPhoneSchema.optional(),
  avatarUrl: z.url().optional(),
  /** Ville de l'utilisateur (facultative, renseignée dans « Mon compte »). */
  city: z.string().min(1).max(80).optional(),
  /** Client OU prestataire (voir rules/accountType.ts). */
  accountType: accountTypeSchema,
  /** Accès au back-office (comptes admin, à part). */
  isAdmin: z.boolean(),
  authProvider: authProviderSchema,
  /** « deleted » = compte anonymisé (RGPD) sans casser l'historique. */
  status: userStatusSchema,
  notificationPrefs: notificationPrefsSchema,
  /** Compte neuf qui n'a pas encore vu le tutoriel de bienvenue du site. Absent ou faux : rien à montrer. */
  tutorialPending: z.boolean().optional(),
  /** Compte neuf à qui on montre la carte « Premiers pas ». Absent ou faux : masquée, ou les 4 étapes sont finies. */
  gettingStartedPending: z.boolean().optional(),
  ...timestamps,
});

/**
 * Ce qu'on montre d'un utilisateur aux AUTRES utilisateurs : prénom et initiale.
 * Ni email, ni téléphone, ni nom complet.
 */
export const publicUserSchema = z.object({
  id: idSchema,
  firstName: z.string().min(1),
  lastNameInitial: z.string().max(2),
  avatarUrl: z.url().optional(),
});

/**
 * Formulaire « Mon compte » (C8). Le compte entier est renvoyé : un champ facultatif
 * absent (téléphone, ville, photo) est RETIRÉ du compte.
 */
export const updateMeInputSchema = z.object({
  firstName: text(1, 50, 'Indique ton prénom'),
  lastName: text(1, 50, userMessages.lastNameRequired),
  phone: frenchPhoneSchema.optional(),
  city: text(1, 80, '').optional(),
  /** Photo de profil. Au MVP mocké : une « data URL » réduite (Supabase Storage au lot 10). */
  avatarUrl: z.url().optional(),
  notificationPrefs: notificationPrefsSchema,
});

/** Un compte de la page de connexion de démo (« Aïssatou, cliente »). */
export const demoAccountSchema = z.object({
  userId: idSchema,
  label: z.string().min(1),
  description: z.string().min(1),
  accountType: accountTypeSchema,
  isAdmin: z.boolean(),
});

/** Session ouverte : l'utilisateur connecté et le jeton à renvoyer à l'API. */
export const sessionSchema = z.object({
  user: userSchema,
  token: z.string().min(1),
});
