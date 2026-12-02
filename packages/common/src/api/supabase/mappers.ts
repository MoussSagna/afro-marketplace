import { userSchema } from '../../schemas';
import type { User } from '../../types';

/*
 * La base parle en snake_case (first_name), nos types en camelCase (firstName).
 * Chaque mapper convertit une ligne de la base et la valide avec le schéma Zod :
 * si la base renvoie autre chose que prévu, on le voit tout de suite.
 */

/** Les colonnes de public.profiles qu'on lit pour construire un User. */
export const PROFILE_COLUMNS =
  'id, email, first_name, last_name, phone, avatar_url, city, roles, auth_provider, status, notification_prefs, created_at, updated_at';

export interface ProfileRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  avatar_url: string | null;
  city: string | null;
  roles: string[];
  auth_provider: string;
  status: string;
  notification_prefs: unknown;
  created_at: string;
  updated_at: string;
}

/** Postgres renvoie « 2026-12-01 12:00:00+00 » : on repasse au format ISO de nos schémas. */
export const toIso = (timestamp: string) => new Date(timestamp).toISOString();

/** null (base) → absent (nos types). */
const optional = <T>(value: T | null) => value ?? undefined;

export function toUser(row: ProfileRow): User {
  return userSchema.parse({
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: optional(row.phone),
    avatarUrl: optional(row.avatar_url),
    city: optional(row.city),
    roles: row.roles,
    authProvider: row.auth_provider,
    status: row.status,
    notificationPrefs: row.notification_prefs,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  });
}
