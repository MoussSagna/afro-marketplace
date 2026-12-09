import { canAccessAdminArea, canAccessClientArea, canAccessProArea, type User } from '@afro/common';

/*
 * V2-1a : un compte est client OU prestataire (agents/v2-organisation-evenements.md, § 8).
 * Ces fonctions pures disent où renvoyer quelqu'un qui ouvre une page de l'autre côté ; les gardes
 * de routes (RequireAuth, ClientSideOnly, VisitorOnly) et les menus s'en servent. Elles s'appuient
 * sur les règles partagées de @afro/common (canAccessClientArea, canAccessProArea…).
 */

/** Les parties du site réservées à un type de compte. */
export type Area = 'client' | 'provider' | 'admin';

type Account = Pick<User, 'accountType' | 'isAdmin'>;

/** L'accueil de l'espace client (un client renvoyé depuis /pro ou « Devenir prestataire » arrive ici). */
export const CLIENT_HOME = '/espace/demandes';
/** L'accueil d'un prestataire : son tableau de bord. */
export const PRO_HOME = '/pro';

/** L'espace de chaque compte : tableau de bord pour un prestataire, espace client sinon. */
export function homeFor(user: Account): string {
  return canAccessProArea(user) ? PRO_HOME : CLIENT_HOME;
}

/** « Mon compte » : dans l'espace du compte (/pro/compte ou /espace/compte). */
export function accountUrlFor(user: Account): string {
  return canAccessProArea(user) ? '/pro/compte' : '/espace/compte';
}

/**
 * Une page réservée à `area`, ouverte par un compte connecté : null si l'accès est permis,
 * sinon l'adresse où le renvoyer. L'admin est traité à part (page « Accès refusé »).
 */
export function areaRedirect(area: Exclude<Area, 'admin'>, user: Account): string | null {
  if (area === 'client') return canAccessClientArea(user) ? null : PRO_HOME;
  return canAccessProArea(user) ? null : CLIENT_HOME;
}

/** Vrai si le compte entre dans le back-office. */
export function canEnterAdmin(user: Account): boolean {
  return canAccessAdminArea(user);
}

/**
 * Les pages publiques du côté client (accueil, recherche, catégories, favoris) : visiteurs et
 * clients oui ; un prestataire connecté part sur son tableau de bord.
 */
export function clientSideRedirect(user: Account | null): string | null {
  return user && !canAccessClientArea(user) ? PRO_HOME : null;
}

/** « Devenir prestataire » : une page pour les visiteurs ; un compte connecté retourne dans son espace. */
export function visitorOnlyRedirect(user: Account | null): string | null {
  return user ? homeFor(user) : null;
}
