/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_MOCKS?: string;
  /** « false » : raccourcis des comptes de démo cachés (calculé par vite.config.ts). */
  readonly VITE_SHOW_DEMO_ACCOUNTS?: string;
  /** Mode Supabase : l'adresse du projet (ex. http://127.0.0.1:54321 en local). */
  readonly VITE_SUPABASE_URL?: string;
  /** Mode Supabase : la clé PUBLIQUE du projet (jamais la clé secrète). */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  /** Adresse publique du site (calculée par vite.config.ts) : canonical, aperçus de partage. */
  readonly VITE_SITE_URL?: string;
  /** Suivi des erreurs : l'adresse (DSN) du projet Sentry. Vide = suivi éteint. À poser en Production seulement. */
  readonly VITE_SENTRY_DSN?: string;
  /** Version du site (calculée par vite.config.ts), notée sur chaque erreur. */
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
