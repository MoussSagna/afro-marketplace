import { ApiError } from '@afro/common';
import { isRouteErrorResponse } from 'react-router';

/**
 * Le suivi des erreurs du site en production (Sentry).
 *
 * - Éteint sans `VITE_SENTRY_DSN` et avec les données de démo : rien n'est téléchargé ni envoyé.
 * - Sentry est chargé à la demande (`./sentry.ts`), sans retarder l'affichage. Une erreur qui arrive
 *   avant est gardée en attente, puis envoyée.
 * - Seules les vraies pannes partent : un refus normal (« mot de passe incorrect ») n'en est pas une.
 */

interface MonitoringEnv {
  VITE_USE_MOCKS?: string;
  VITE_SENTRY_DSN?: string;
  VITE_APP_VERSION?: string;
}

export interface MonitoringOptions {
  dsn: string;
  release?: string;
}

type SendError = (error: unknown) => void;
type LoadMonitoring = () => Promise<{ initSentry: (options: MonitoringOptions) => SendError }>;

type State =
  { status: 'off' } | { status: 'loading'; pending: unknown[] } | { status: 'on'; send: SendError };

let state: State = { status: 'off' };

export async function startErrorMonitoring(
  env: MonitoringEnv,
  load: LoadMonitoring = () => import('./sentry'),
): Promise<void> {
  const dsn = env.VITE_SENTRY_DSN?.trim();
  if (!dsn || env.VITE_USE_MOCKS === 'true') {
    state = { status: 'off' };
    return;
  }

  const pending: unknown[] = [];
  state = { status: 'loading', pending };
  try {
    const { initSentry } = await load();
    const send = initSentry({
      dsn,
      release: env.VITE_APP_VERSION ? `wenzee-web@${env.VITE_APP_VERSION}` : undefined,
    });
    state = { status: 'on', send };
    pending.forEach(send);
  } catch {
    // Bloqué par une extension ou pas de réseau : le site marche sans le suivi.
    state = { status: 'off' };
  }
}

/** Signale une erreur attrapée par le code (API, page qui plante). Ne lève jamais d'erreur. */
export function captureError(error: unknown): void {
  if (isExpectedError(error)) return;
  if (state.status === 'loading') state.pending.push(error);
  if (state.status === 'on') state.send(error);
}

/** Les messages des navigateurs quand le réseau est coupé (parfois recopiés dans une ApiError). */
const NETWORK_ERROR =
  /^(TypeError: )?(Failed to fetch( \(.*\))?$|NetworkError when attempting|Load failed( \(.*\))?$)/;

/** Vrai pour ce qui n'est pas une panne du site : refus de l'API, adresse inconnue, réseau coupé. */
export function isExpectedError(error: unknown): boolean {
  if (isRouteErrorResponse(error)) return error.status < 500;
  if (error instanceof ApiError && error.status < 500) return true;
  if (typeof error !== 'object' || error === null) return false;
  // Pas de « instanceof Error » : une requête annulée est une DOMException.
  const { name, message } = error as Partial<Error>;
  return name === 'AbortError' || NETWORK_ERROR.test(message ?? '');
}
