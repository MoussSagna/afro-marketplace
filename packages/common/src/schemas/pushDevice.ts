import { z } from 'zod';

/** L'adresse qu'Expo donne à un téléphone pour lui envoyer des notifications push. */
const pushTokenSchema = z
  .string()
  .max(200)
  .regex(/^Expo(?:nent)?PushToken\[[^\][\s]+\]$/, 'Téléphone non reconnu.');

/** Un téléphone qui accepte les notifications push (sprint 15). */
export const pushDeviceInputSchema = z.object({
  token: pushTokenSchema,
  platform: z.enum(['ios', 'android']),
});
