import { z } from 'zod';
import { idSchema, isoDateTimeSchema, text, timestamps } from './common';

/** Une conversation par demande de devis, entre le client et le prestataire. */
export const conversationSchema = z.object({
  id: idSchema,
  quoteRequestId: idSchema,
  clientId: idSchema,
  /** L'utilisateur propriétaire du profil prestataire. */
  providerUserId: idSchema,
  lastMessageAt: isoDateTimeSchema,
  unreadCountClient: z.number().int().nonnegative(),
  unreadCountProvider: z.number().int().nonnegative(),
  ...timestamps,
});

/** « system » = message automatique (« Devis envoyé », « Réservation confirmée »). */
export const messageKindSchema = z.enum(['text', 'attachment', 'system']);

export const attachmentSchema = z.object({
  url: z.url(),
  name: z.string().min(1),
  mimeType: z.string().min(1),
});

export const messageSchema = z.object({
  id: idSchema,
  conversationId: idSchema,
  senderId: idSchema,
  kind: messageKindSchema,
  body: z.string(),
  attachments: z.array(attachmentSchema).optional(),
  /** true si un téléphone ou un email a été masqué (règle n° 7). */
  hasMaskedContent: z.boolean(),
  readAt: isoDateTimeSchema.optional(),
  ...timestamps,
});

export const sendMessageInputSchema = z.object({
  body: text(1, 2000, 'Le message est vide'),
});

/**
 * Les actions du mode sélection de la messagerie (bouton « ⋮ » → « Choisir des discussions »).
 * Elles ne valent QUE pour la personne qui les fait : l'autre participant ne voit rien changer.
 */
export const conversationActionSchema = z.enum([
  'read',
  'unread',
  'archive',
  'unarchive',
  'delete',
]);

/** Agir sur plusieurs conversations en un seul appel (tout ou rien). */
export const updateConversationsInputSchema = z.object({
  ids: z.array(idSchema).min(1, 'Choisis au moins une conversation').max(200),
  action: conversationActionSchema,
});

/**
 * L'état d'une conversation POUR UN participant (table `conversation_states`).
 * - `archivedAt` : archivée (filtre « Archivées ») ; retiré quand l'autre personne écrit.
 * - `deletedAt` : supprimée pour lui ; elle réapparaît si un message plus récent arrive,
 *   avec seulement les messages d'après.
 * - `markedUnread` : « marquée non lue » à la main, jusqu'à ce qu'il l'ouvre.
 */
export const conversationStateSchema = z.object({
  conversationId: idSchema,
  userId: idSchema,
  archivedAt: isoDateTimeSchema.optional(),
  deletedAt: isoDateTimeSchema.optional(),
  markedUnread: z.boolean(),
  updatedAt: isoDateTimeSchema,
});
