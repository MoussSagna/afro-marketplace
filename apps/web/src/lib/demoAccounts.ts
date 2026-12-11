/**
 * Côté site : true si les raccourcis « comptes de démo » s'affichent. Jamais en production :
 * la valeur est calculée au build par vite.config.ts (voir ./demoAccountsBuild.ts).
 * Lu à chaque appel, pour que les tests puissent changer de mode avec
 * `vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'false')`.
 */
export function showsDemoAccounts(): boolean {
  return import.meta.env.VITE_SHOW_DEMO_ACCOUNTS !== 'false';
}
