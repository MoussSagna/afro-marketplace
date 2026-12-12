/**
 * Les raccourcis « comptes de démo » (page de connexion, lien « comptes de test » de la fenêtre
 * de connexion) ne doivent JAMAIS apparaître sur le site de production.
 *
 * La décision est prise au moment du build (vite.config.ts), à partir de `VERCEL_ENV`,
 * que Vercel fournit tout seul : « production » pour la branche main, « preview » pour dev
 * et les PR. Rien à régler à la main, rien à retenir lors d'une fusion dev → main.
 */

export interface DemoAccountsBuildEnv {
  /** Fourni par Vercel : production, preview ou development. */
  VERCEL_ENV?: string;
  /** Facultatif : « false » cache aussi les raccourcis ailleurs qu'en production. */
  SHOW_DEMO_ACCOUNTS?: string;
}

/**
 * true si le build doit montrer les comptes de démo.
 * En production, c'est toujours non : aucune variable ne peut les faire réapparaître.
 */
export function demoAccountsVisibleAtBuild(env: DemoAccountsBuildEnv): boolean {
  if (env.VERCEL_ENV === 'production') return false;
  return env.SHOW_DEMO_ACCOUNTS !== 'false';
}
