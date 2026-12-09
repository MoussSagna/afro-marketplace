import type { AccountType, User } from '../types';

/*
 * V2-1a : un compte est CLIENT ou PRESTATAIRE, jamais les deux (agents/v2-organisation-evenements.md, § 8).
 * Ces règles sont partagées par le site, l'app mobile et le faux serveur ; la base Supabase applique
 * les mêmes (migration 20261209120000_comptes_separes.sql).
 *
 * - Client : recherche, favoris, événements, demandes de devis, messages, compte.
 * - Prestataire : tableau de bord, profil, demandes reçues, devis, agenda, messages, compte.
 * - Admin : le back-office, à part (`isAdmin`), en plus de son type de compte.
 */

type WithAccountType = Pick<User, 'accountType'>;

/** L'espace client (favoris, événements, demandes de devis…) : comptes client seulement. */
export function canAccessClientArea(user: WithAccountType): boolean {
  return user.accountType === 'client';
}

/** L'espace prestataire (/pro/…) : comptes prestataire seulement. */
export function canAccessProArea(user: WithAccountType): boolean {
  return user.accountType === 'provider';
}

/** Le back-office : comptes admin seulement. */
export function canAccessAdminArea(user: Pick<User, 'isAdmin'>): boolean {
  return user.isAdmin;
}

/** Les deux refus, avec le même code et le même message côté mocks et côté Supabase. */
export const ACCOUNT_TYPE_ERRORS = {
  clientOnly: {
    status: 403,
    code: 'client_account_only',
    message: 'Réservé aux comptes client : un compte prestataire ne peut pas faire ça.',
  },
  providerOnly: {
    status: 403,
    code: 'provider_account_only',
    message:
      'Réservé aux comptes prestataire : crée un compte prestataire pour proposer tes services.',
  },
} as const;

/** Le type d'un compte créé sans choix explicite (ancien formulaire, connexion Google directe). */
export const DEFAULT_ACCOUNT_TYPE: AccountType = 'client';
