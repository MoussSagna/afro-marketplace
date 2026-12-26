import { isExpectedError } from '@afro/common';

/**
 * Le suivi des erreurs de l'app (Sentry), comme sur le site (`apps/web/src/lib/errorMonitoring.ts`).
 *
 * - Éteint sans `EXPO_PUBLIC_SENTRY_DSN` et avec les données de démo : rien n'est envoyé.
 * - Seules les vraies pannes partent : un refus normal (« mot de passe incorrect ») ou un réseau coupé n'en
 *   est pas une.
 *
 * Ce fichier ne charge pas Sentry (voir `startErrorMonitoring.ts`) : le reste du code peut s'en servir partout.
 */

interface MonitoringEnv {
  dsn: string | undefined;
  usesDemoData: boolean;
}

type SendError = (error: unknown) => void;

let send: SendError | null = null;

export function startErrorMonitoring(
  { dsn, usesDemoData }: MonitoringEnv,
  initSentry: (dsn: string) => SendError,
): void {
  const address = dsn?.trim();
  send = address && !usesDemoData ? initSentry(address) : null;
}

/** Signale une erreur attrapée par le code (API, écran qui plante). */
export function captureError(error: unknown): void {
  if (!isExpectedError(error)) send?.(error);
}
