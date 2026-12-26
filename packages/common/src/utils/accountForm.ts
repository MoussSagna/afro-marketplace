import { z } from 'zod';
import { authMessages } from '../schemas/auth';
import { frenchPhoneSchema, notificationPrefsSchema, userMessages } from '../schemas/user';
import type { NotificationPrefs, UpdateMeInput, User } from '../types';

/**
 * Le formulaire C8 (site et app). Téléphone, ville et photo sont facultatifs : un champ vide les retire.
 * L'app ne montre pas encore la ville ni la photo : elle les renvoie telles quelles (`accountDefaults`).
 */
export const accountFormSchema = z.object({
  firstName: z.string().trim().min(1, authMessages.firstNameRequired).max(50),
  lastName: z.string().trim().min(1, userMessages.lastNameRequired).max(50),
  phone: z.union([z.literal(''), frenchPhoneSchema]),
  city: z.string().trim().max(80, '80 caractères maximum'),
  /** Vide : pas de photo (les initiales s'affichent). */
  avatarUrl: z.union([z.literal(''), z.url()]),
  notificationPrefs: notificationPrefsSchema,
});
export type AccountFormValues = z.input<typeof accountFormSchema>;

export const accountDefaults = (user: User): AccountFormValues => ({
  firstName: user.firstName,
  lastName: user.lastName,
  phone: user.phone ?? '',
  city: user.city ?? '',
  avatarUrl: user.avatarUrl ?? '',
  notificationPrefs: user.notificationPrefs,
});

export function toUpdateMeInput(values: z.output<typeof accountFormSchema>): UpdateMeInput {
  const { phone, city, avatarUrl, ...rest } = values;
  return {
    ...rest,
    ...(phone && { phone }),
    ...(city && { city }),
    ...(avatarUrl && { avatarUrl }),
  };
}

/** Les sujets et les canaux des préférences de notification, dans l'ordre d'affichage. */
export const NOTIFICATION_TOPIC_KEYS = [
  'quotes',
  'messages',
  'bookings',
  'marketing',
  'checklist',
] as const;
const NOTIFICATION_CHANNEL_KEYS = ['email', 'sms', 'push'] as const;

/** Un sujet absent (« checklist », comptes d'avant) : e-mail allumé, le reste coupé. */
const MISSING_TOPIC = { email: true, push: false, sms: false };
export const topicChannels = (prefs: NotificationPrefs, topic: keyof NotificationPrefs) =>
  prefs[topic] ?? MISSING_TOPIC;

/** Vrai si les deux jeux de préférences sont identiques (formulaire « modifié » ou non). */
export const samePrefs = (a: NotificationPrefs, b: NotificationPrefs): boolean =>
  NOTIFICATION_TOPIC_KEYS.every((topic) =>
    NOTIFICATION_CHANNEL_KEYS.every(
      (channel) => topicChannels(a, topic)[channel] === topicChannels(b, topic)[channel],
    ),
  );
