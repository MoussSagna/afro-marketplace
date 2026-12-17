import { z } from 'zod';
import { idSchema, isoDateTimeSchema, text, timestamps } from './common';
import { userStatusSchema } from './user';

export const reportTargetTypeSchema = z.enum(['provider', 'review', 'message', 'media', 'user']);
export const reportReasonSchema = z.enum([
  'fraud',
  'inappropriate',
  'spam',
  'fake_review',
  'other',
]);
export const reportStatusSchema = z.enum(['open', 'resolved', 'dismissed']);

/**
 * Un signalement. targetType dit dans quelle entité chercher targetId
 * (on appelle ça une relation « polymorphe »).
 */
export const reportSchema = z.object({
  id: idSchema,
  reporterId: idSchema,
  targetType: reportTargetTypeSchema,
  targetId: idSchema,
  reason: reportReasonSchema,
  details: z.string().optional(),
  status: reportStatusSchema,
  ...timestamps,
});

export const createReportInputSchema = z.object({
  targetType: reportTargetTypeSchema,
  targetId: idSchema,
  reason: reportReasonSchema,
  details: text(0, 1000, '').optional(),
});

/**
 * Ce que l'admin fait d'un signalement (A3).
 * `warn_user` (17/12/2026) : avertir l'auteur. `note` est alors le message qu'il lira à sa
 * prochaine visite (10 caractères minimum) ; `hideContent` masque aussi le contenu.
 */
export const resolveReportInputSchema = z
  .object({
    outcome: z.enum(['dismiss', 'hide_content', 'suspend_user', 'warn_user']),
    note: text(0, 1000, '').optional(),
    hideContent: z.boolean().optional(),
  })
  .refine((input) => input.outcome !== 'warn_user' || (input.note ?? '').length >= 10, {
    path: ['note'],
    message: 'Écris un message d’au moins 10 caractères',
  });

/** L'admin change le statut d'un compte (A4). */
export const setUserStatusInputSchema = z.object({
  status: userStatusSchema.exclude(['deleted']),
  note: text(3, 1000, 'Indique un motif'),
});

export const moderationActionTypeSchema = z.enum([
  'validate_profile',
  'request_changes',
  'reject_profile',
  'hide_content',
  'dismiss_report',
  'suspend_user',
  'ban_user',
  'reactivate_user',
  // A2 bis (17/12/2026) : depuis la page « Prestataires ».
  'unpublish_profile',
  'republish_profile',
  'verify_pro',
  'unverify_pro',
  // A3 bis (17/12/2026) : avertir l'auteur d'un contenu signalé.
  'warn_user',
]);

/**
 * Le journal des actions d'admin. Jamais modifié ni supprimé :
 * il sert de preuve en cas de contestation (d'où l'absence d'updatedAt).
 */
export const moderationActionSchema = z.object({
  id: idSchema,
  adminId: idSchema,
  action: moderationActionTypeSchema,
  targetType: z.enum(['provider', 'review', 'message', 'media', 'user', 'report']),
  targetId: idSchema,
  note: z.string().optional(),
  createdAt: isoDateTimeSchema,
});

/**
 * Un avertissement de l'équipe (A3 bis) : la personne le lit à sa prochaine visite, puis
 * clique « J'ai compris » (`acknowledgedAt`). Sa trace côté admin est l'action `warn_user` du journal.
 */
export const userWarningSchema = z.object({
  id: idSchema,
  userId: idSchema,
  message: z.string().min(1),
  createdAt: isoDateTimeSchema,
  acknowledgedAt: isoDateTimeSchema.optional(),
});
