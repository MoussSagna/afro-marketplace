import { canAccessProArea, type User } from '@afro/common';
import { HOME } from './authFlowStore';

/*
 * Comptes séparés (V2-1a) : un compte est client OU prestataire. Ces fonctions pures disent où arrive
 * chaque compte ; les gardes (ClientOnly, ProOnly) et la fin de la connexion s'en servent.
 * Le vrai contrôle se fait côté serveur (rules/accountType.ts).
 */

/** L'accueil d'un prestataire : son tableau de bord. */
export const PRO_HOME = '/pro';

type Account = Pick<User, 'accountType'>;

/** L'accueil de chaque compte : tableau de bord pour un prestataire, Recherche sinon. */
export function homeFor(user: Account | null): typeof PRO_HOME | typeof HOME {
  return user && canAccessProArea(user) ? PRO_HOME : HOME;
}

/**
 * Où aller après la connexion : l'écran demandé s'il est du bon côté, sinon l'accueil du compte.
 * (Un prestataire qui s'est connecté depuis « Favoris » arrive sur son tableau de bord.)
 */
export function landingFor(user: Account | null, target: string): string {
  const isProScreen = target === PRO_HOME || target.startsWith(`${PRO_HOME}/`);
  return isProScreen === (homeFor(user) === PRO_HOME) ? target : homeFor(user);
}
