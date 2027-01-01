import { canAccessClientArea, type ApiClient, type User } from '@afro/common';
import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import type { Href } from 'expo-router';
import { Platform } from 'react-native';
import { usesDemoData } from '@/lib/api/client';
import { usePushTokenStore } from '@/stores/pushToken';
import { useSessionStore } from '@/stores/session';
import { needHref } from '../events/needs/needHref';
import { conversationHref } from '../messaging/conversationHref';

/** L'identifiant du projet Expo, ajouté dans app.json par `eas init`. */
const projectId = () =>
  (Constants.expoConfig?.extra?.eas as { projectId?: string } | undefined)?.projectId;

/**
 * Ce téléphone peut-il recevoir des notifications push ? Non en démo (rien n'est envoyé), sans projet Expo,
 * ni dans Expo Go sur Android (retiré par Expo) : on ne demande alors aucune autorisation.
 */
export function isPushAvailable(): boolean {
  const androidExpoGo = Platform.OS === 'android' && isRunningInExpoGo();
  return !usesDemoData && Boolean(projectId()) && !androidExpoGo;
}

/**
 * Enregistre ce téléphone pour le compte connecté, si les notifications sont autorisées. Sans effet sinon.
 * Un échec (pas de réseau…) ne gêne pas l'utilisateur : on réessaie à la prochaine ouverture de l'app.
 */
export async function registerPhone(api: ApiClient): Promise<void> {
  const userId = useSessionStore.getState().user?.id;
  if (!userId || !isPushAvailable()) return;
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: projectId() });
    // Déconnecté (ou autre compte) pendant l'attente : ce n'est plus son téléphone.
    if (useSessionStore.getState().user?.id !== userId) return;
    await api.registerPushDevice({ token, platform: Platform.OS === 'ios' ? 'ios' : 'android' });
    usePushTokenStore.getState().setToken(token);
  } catch (error) {
    if (__DEV__) console.warn('Notifications push : téléphone non enregistré', error);
  }
}

type NotificationData = Record<string, unknown> | null | undefined;

/**
 * L'écran à ouvrir quand on touche une notification (`data` écrit par `_shared/push/messages.ts`).
 * null si elle est inconnue ou destinée à l'autre type de compte (un ancien compte de ce téléphone).
 */
export function notificationHref(data: NotificationData, user: User): Href | null {
  const id = (key: string) => {
    const value = data?.[key];
    return typeof value === 'string' && value !== '' ? value : null;
  };
  const isClient = canAccessClientArea(user);
  const requestId = id('quoteRequestId');
  const conversationId = id('conversationId');
  const eventId = id('eventId');
  const needId = id('needId');
  switch (data?.type) {
    case 'new_request':
      return !isClient && requestId
        ? { pathname: '/pro/demande/[id]', params: { id: requestId } }
        : null;
    case 'new_quote':
      return isClient && requestId
        ? { pathname: '/demande/[id]', params: { id: requestId } }
        : null;
    case 'quote_accepted':
      return isClient ? null : '/pro/reservations';
    case 'booking_confirmed':
      return isClient ? '/reservations' : null;
    case 'new_need':
    case 'need_filled':
      return !isClient && needId
        ? { pathname: '/pro/opportunites/[needId]', params: { needId } }
        : null;
    case 'new_proposal':
      return isClient && eventId && needId ? needHref(eventId, needId) : null;
    case 'new_message':
      return conversationId
        ? conversationHref(conversationId, isClient ? 'client' : 'provider')
        : null;
    default:
      return null;
  }
}

/** Un message de la conversation déjà à l'écran : inutile de l'annoncer. */
export function isAlreadyOnScreen(data: NotificationData, pathname: string): boolean {
  return (
    data?.type === 'new_message' &&
    pathname.endsWith(`/conversations/${String(data.conversationId)}`)
  );
}
