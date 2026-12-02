import type { User } from '../types';
import { buildSeed } from './seed/buildSeed';
import { DEMO_PASSWORD, seedDemoAccounts } from './seed/people';

/*
 * Transforme le jeu de démo des mocks (buildSeed) en SQL pour Supabase (supabase/seed.sql).
 * Une seule source pour les données de démo : on modifie le seed TypeScript, puis
 * `pnpm db:seed-sql` régénère le fichier SQL. Un test vérifie qu'il est à jour.
 *
 * S2 : les comptes (auth.users + profils) et les comptes de démo.
 * S3 et suivantes ajouteront le catalogue, les demandes, etc.
 *
 * Ce fichier n'est PAS exporté par `@afro/common/mocks` : il ne sert qu'au script et au test.
 */

/**
 * Les dates du seed sont relatives à « maintenant » (une réservation « dans 20 jours »).
 * On construit le seed à cette date fixe, puis chaque date devient `now() + N secondes`
 * dans le SQL : le fichier ne change pas d'un jour à l'autre, et les dates restent relatives.
 */
export const SEED_SQL_REFERENCE_DATE = new Date('2026-12-01T12:00:00.000Z');

/**
 * Un uuid stable pour un identifiant du mock (« user-aissatou » donne toujours le même).
 * Postgres veut des uuid ; le hachage (FNV-1a, 4 variantes) suffit pour un jeu de démo.
 */
export function seedUuid(id: string): string {
  const words = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x7f4a7c15].map((seed) => {
    let hash = seed >>> 0;
    for (const char of `${id}#${seed}`) {
      hash ^= char.codePointAt(0)!;
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
  });
  const hex = words.join('');
  // Format uuid, version 4 et variante RFC 4122 (pour que tous les outils l'acceptent).
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `${((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16)}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join('-');
}

/** Un texte SQL entre apostrophes (les apostrophes du texte sont doublées). */
export function sqlText(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlNullableText(value: string | undefined): string {
  return value === undefined ? 'null' : sqlText(value);
}

/** Une date ISO du seed → `now() + interval 'N seconds'` (relative à la date de référence). */
export function sqlTimestamp(iso: string): string {
  const seconds = Math.round((Date.parse(iso) - SEED_SQL_REFERENCE_DATE.getTime()) / 1000);
  if (seconds === 0) return 'now()';
  return `now() ${seconds < 0 ? '-' : '+'} interval '${Math.abs(seconds)} seconds'`;
}

function sqlRoles(roles: readonly string[]): string {
  return `array[${roles.map(sqlText).join(', ')}]::public.user_role[]`;
}

function userSql(user: User): string {
  const id = sqlText(seedUuid(user.id));
  const email = sqlText(user.email.toLowerCase());
  const created = sqlTimestamp(user.createdAt);
  const updated = sqlTimestamp(user.updatedAt);
  const userMeta = sqlText(JSON.stringify({ first_name: user.firstName }));
  return `-- ${user.id}
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', ${id}, 'authenticated', 'authenticated', ${email},
  extensions.crypt(${sqlText(DEMO_PASSWORD)}, extensions.gen_salt('bf')), ${created},
  '{"provider": "email", "providers": ["email"]}', ${userMeta}, ${created}, ${updated},
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  ${id}, ${id}, 'email',
  jsonb_build_object('sub', ${id}, 'email', ${email}, 'email_verified', true), ${created}, ${updated}
);
update public.profiles set
  last_name = ${sqlText(user.lastName)},
  phone = ${sqlNullableText(user.phone)},
  city = ${sqlNullableText(user.city)},
  avatar_url = ${sqlNullableText(user.avatarUrl)},
  roles = ${sqlRoles(user.roles)},
  status = ${sqlText(user.status)},
  notification_prefs = ${sqlText(JSON.stringify(user.notificationPrefs))},
  created_at = ${created},
  updated_at = ${updated}
where id = ${id};`;
}

/** Le contenu complet de supabase/seed.sql. */
export function buildSeedSql(): string {
  const data = buildSeed(SEED_SQL_REFERENCE_DATE);
  const sections = [
    `-- Données de démo du Supabase local et de staging. FICHIER GÉNÉRÉ : ne pas modifier à la main.
-- Source : packages/common/src/mocks/seed (le même jeu que les mocks). Régénérer : pnpm db:seed-sql
-- Jamais appliqué en production. Mot de passe de tous les comptes : celui des mocks (DEMO_PASSWORD).

-- Pendant le seed, updated_at garde la valeur du jeu de démo.
alter table public.profiles disable trigger profiles_set_updated_at;`,
    '-- ------------------------------------------------------------ Comptes',
    ...data.users.map(userSql),
    '-- ------------------------------------------------------------ Comptes de démo',
    ...seedDemoAccounts.map((account, position) => {
      const user = data.users.find((u) => u.id === account.userId)!;
      return `insert into public.demo_accounts (user_id, email, label, description, roles, position)
values (${sqlText(seedUuid(account.userId))}, ${sqlText(user.email.toLowerCase())}, ${sqlText(account.label)}, ${sqlText(account.description)}, ${sqlRoles(account.roles)}, ${position});`;
    }),
    'alter table public.profiles enable trigger profiles_set_updated_at;',
  ];
  return `${sections.join('\n\n')}\n`;
}
