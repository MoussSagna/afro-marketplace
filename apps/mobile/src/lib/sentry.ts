import { cleanBreadcrumb, cleanEvent, isExpectedError } from '@afro/common';
import {
  breadcrumbsIntegration,
  captureException,
  createReactNativeRewriteFrames,
  debugMetaIntegration,
  dedupeIntegration,
  inboundFiltersIntegration,
  init,
  nativeLinkedErrorsIntegration,
  reactNativeErrorHandlersIntegration,
  reactNativeInfoIntegration,
  type ReactNativeOptions,
} from '@sentry/react-native';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Le réglage de Sentry, avec le minimum de données personnelles, comme sur le site : ni compte, ni adresse IP,
 * ni nom du téléphone, ni texte saisi, ni touchers. On choisit donc nous-mêmes les intégrations.
 *
 * `enableNative: false` : seules les erreurs du code JavaScript partent, et toutes passent par `cleanEvent`.
 * La partie native (plantages d'iOS ou d'Android) envoie ses rapports sans passer par ici.
 */
export function initSentry(
  dsn: string,
  /** Remplaçable dans les tests, pour ne rien envoyer. */
  transport?: ReactNativeOptions['transport'],
): (error: unknown) => void {
  init({
    dsn,
    transport,
    release: `wenzee-mobile@${Constants.expoConfig?.version ?? 'inconnue'}`,
    environment: __DEV__ ? 'development' : 'production',
    enableNative: false,
    enableAutoSessionTracking: false,
    sendDefaultPii: false,
    sendClientReports: false,
    initialScope: { contexts: { os: { name: Platform.OS, version: String(Platform.Version) } } },
    defaultIntegrations: false,
    integrations: [
      reactNativeErrorHandlersIntegration(),
      nativeLinkedErrorsIntegration(),
      inboundFiltersIntegration(),
      dedupeIntegration(),
      reactNativeInfoIntegration(),
      createReactNativeRewriteFrames(),
      debugMetaIntegration(),
      breadcrumbsIntegration({ console: false, dom: false }),
    ],
    beforeBreadcrumb: (breadcrumb) => cleanBreadcrumb(breadcrumb),
    beforeSend: (event, hint) =>
      isExpectedError(hint.originalException) ? null : cleanEvent(event),
  });
  return (error) => void captureException(error);
}
