import {
  breadcrumbsIntegration,
  browserApiErrorsIntegration,
  captureException,
  dedupeIntegration,
  eventFiltersIntegration,
  globalHandlersIntegration,
  httpContextIntegration,
  init,
  linkedErrorsIntegration,
  type Breadcrumb,
  type BrowserOptions,
  type ErrorEvent,
} from '@sentry/browser';
import { isExpectedError, type MonitoringOptions } from './errorMonitoring';

/*
 * Le réglage de Sentry, chargé seulement quand le suivi est allumé (voir errorMonitoring.ts).
 *
 * Le minimum de données personnelles, comme l'annonce la politique de confidentialité : ni compte, ni
 * adresse IP, ni cookies, ni texte saisi, ni clics, ni contenu des requêtes. Sentry collecte presque tout
 * par défaut depuis sa version 11 : on choisit donc nous-mêmes les intégrations et `dataCollection`.
 */

const EMAIL = /[^\s@"'(<=]+@[^\s@"')>]+\.[a-z]{2,}/gi;

/** Une adresse sans ses paramètres (recherche, e-mail, code de connexion…). */
export function withoutQuery(url: string): string {
  return url.replace(/[?#].*$/, '');
}

export function cleanBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  if (!breadcrumb.data) return breadcrumb;
  const data = { ...breadcrumb.data };
  for (const key of ['url', 'from', 'to']) {
    if (typeof data[key] === 'string') data[key] = withoutQuery(data[key]);
  }
  return { ...breadcrumb, data };
}

export function cleanEvent(event: ErrorEvent): ErrorEvent {
  for (const exception of event.exception?.values ?? []) {
    exception.value = exception.value?.replace(EMAIL, '[e-mail]');
  }
  if (event.message) event.message = event.message.replace(EMAIL, '[e-mail]');
  if (event.request?.url) event.request.url = withoutQuery(event.request.url);
  return event;
}

export function initSentry(
  { dsn, release }: MonitoringOptions,
  /** Remplaçable dans les tests, pour ne rien envoyer. */
  transport?: BrowserOptions['transport'],
): (error: unknown) => void {
  init({
    dsn,
    release,
    transport,
    environment: 'production',
    sendClientReports: false,
    // Pas de statistiques de visite (browserSession), de console ni de clics.
    defaultIntegrations: false,
    integrations: [
      eventFiltersIntegration(),
      browserApiErrorsIntegration(),
      globalHandlersIntegration(),
      linkedErrorsIntegration(),
      dedupeIntegration(),
      httpContextIntegration(),
      breadcrumbsIntegration({ dom: false }),
    ],
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { request: { allow: ['User-Agent'] }, response: false },
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
    },
    beforeBreadcrumb: cleanBreadcrumb,
    beforeSend: (event, hint) =>
      isExpectedError(hint.originalException) ? null : cleanEvent(event),
  });
  return (error) => void captureException(error);
}
