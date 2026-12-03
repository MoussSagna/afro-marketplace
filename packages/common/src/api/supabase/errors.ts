import type { AuthError, PostgrestError } from '@supabase/supabase-js';
import type { z } from 'zod';
import { ApiError } from '../ApiClient';

/*
 * Les erreurs de Supabase, traduites en ApiError avec les MÊMES codes que le faux
 * serveur (mocks/handlers) : les écrans affichent donc les mêmes messages.
 */

export const unauthenticated = () =>
  new ApiError(401, 'Connecte-toi pour continuer.', 'unauthenticated');

export const invalidCode = () =>
  new ApiError(400, 'Code incorrect. Vérifie le code reçu par email.', 'invalid_code');

export const accountInactive = () =>
  new ApiError(403, 'Ce compte est suspendu.', 'account_inactive');

export const invalidCredentials = () =>
  new ApiError(401, 'Email ou mot de passe incorrect.', 'invalid_credentials');

/** Valide une entrée avec son schéma Zod (comme le faux serveur), sinon ApiError 400. */
export function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new ApiError(
      400,
      parsed.error.issues[0]?.message ?? 'Données invalides.',
      'invalid_input',
    );
  }
  return parsed.data;
}

/** Une erreur de Supabase Auth (connexion, inscription, codes) → ApiError. */
export function fromAuthError(error: AuthError): ApiError {
  switch (error.code) {
    case 'invalid_credentials':
      return invalidCredentials();
    case 'email_not_confirmed':
      return new ApiError(
        403,
        'Confirme ton adresse email avec le code reçu.',
        'email_not_confirmed',
      );
    case 'otp_expired':
    case 'otp_disabled':
      return invalidCode();
    case 'user_already_exists':
    case 'email_exists':
      return new ApiError(
        409,
        'Un compte existe déjà avec cet email. Connecte-toi.',
        'email_taken',
      );
    case 'same_password':
      return new ApiError(422, 'Choisis un mot de passe différent de l’actuel.', 'same_password');
    case 'weak_password':
      return new ApiError(400, error.message, 'invalid_input');
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new ApiError(
        429,
        'Trop de tentatives. Réessaie dans quelques minutes.',
        'rate_limited',
      );
    default:
      return new ApiError(error.status ?? 500, error.message, error.code);
  }
}

/** Une erreur de la base (requête refusée, contrainte…) → ApiError. */
export function fromDbError(error: PostgrestError): ApiError {
  // Erreur « métier » levée par une fonction SQL : hint = « <statut>:<code> » (voir la
  // migration de l'espace pro), le message est déjà rédigé pour l'utilisateur.
  const business = /^(\d{3}):([a-z_]+)$/.exec(error.hint ?? '');
  if (business) return new ApiError(Number(business[1]), error.message, business[2]);
  // 42501 : refusé par les droits ou les règles d'accès (RLS).
  if (error.code === '42501') {
    return new ApiError(403, 'Action non autorisée.', 'forbidden');
  }
  return new ApiError(500, error.message, error.code);
}
