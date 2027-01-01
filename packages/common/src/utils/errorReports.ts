import { ApiError } from '../api';

/*
 * Ce que le site et l'app ont en commun pour leurs rapports de panne (Sentry) : ce qui n'est pas une panne,
 * et ce qu'on retire d'un rapport avant de l'envoyer.
 */

/** Les messages d'un réseau coupé (navigateurs, puis téléphone), parfois recopiés dans une ApiError. */
const NETWORK_ERROR =
  /^(\w+: )?(Failed to fetch( \(.*\))?$|NetworkError when attempting|Load failed( \(.*\))?$|fetch failed|Network request (failed|timed out))/;

/** Vrai pour ce qui n'est pas une panne : refus normal de l'API, réseau coupé, requête annulée. */
export function isExpectedError(error: unknown): boolean {
  if (error instanceof ApiError && error.status < 500) return true;
  if (typeof error !== 'object' || error === null) return false;
  // Pas de « instanceof Error » : une requête annulée est une DOMException.
  const { name, message } = error as Partial<Error>;
  return name === 'AbortError' || NETWORK_ERROR.test(message ?? '');
}

const EMAIL = /[^\s@"'(<=]+@[^\s@"')>]+\.[a-z]{2,}/gi;

/** Une adresse sans ses paramètres (recherche, e-mail, code de connexion…). */
const withoutQuery = (url: string) => url.replace(/[?#].*$/, '');

/** Une trace (page visitée, appel à l'API) sans les paramètres de ses adresses. */
export function cleanBreadcrumb<T extends { data?: Record<string, unknown> }>(breadcrumb: T): T {
  if (!breadcrumb.data) return breadcrumb;
  const data = { ...breadcrumb.data };
  for (const key of ['url', 'from', 'to']) {
    const value = data[key];
    if (typeof value === 'string') data[key] = withoutQuery(value);
  }
  return { ...breadcrumb, data };
}

/** La partie d'un rapport Sentry qu'on nettoie (le site et l'app n'ont pas la même version de Sentry). */
interface ErrorReport {
  message?: string;
  exception?: { values?: { value?: string }[] };
  request?: { url?: string };
}

/** Un rapport sans adresse e-mail ni paramètres d'adresse. */
export function cleanEvent<T extends ErrorReport>(event: T): T {
  for (const exception of event.exception?.values ?? []) {
    exception.value = exception.value?.replace(EMAIL, '[e-mail]');
  }
  if (event.message) event.message = event.message.replace(EMAIL, '[e-mail]');
  if (event.request?.url) event.request.url = withoutQuery(event.request.url);
  return event;
}
