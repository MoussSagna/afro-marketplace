import { useApiClient } from '@afro/common';
import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useSessionStore } from '@/stores/session';
import { isAlreadyOnScreen, isPushAvailable, notificationHref, registerPhone } from './push';

/** Les notifications push de toute l'app. N'affiche rien : monté une fois, à la racine (app/_layout.tsx). */
export function PushNotifications() {
  return isPushAvailable() ? <PushWatcher /> : null;
}

/**
 * - à l'ouverture et à chaque connexion, enregistre le téléphone (si c'est autorisé) ;
 * - app ouverte : montre la notification, sauf pour la conversation déjà à l'écran, et rafraîchit les données ;
 * - notification touchée : ouvre le bon écran, même si l'app était fermée.
 */
function PushWatcher() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const user = useSessionStore((s) => s.user);
  const userId = user?.id;
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (userId) void registerPhone(api);
  }, [api, userId]);

  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async ({ request }) => {
        const show = !isAlreadyOnScreen(request.content.data, pathname);
        return {
          shouldShowBanner: show,
          shouldShowList: show,
          shouldPlaySound: show,
          shouldSetBadge: false,
        };
      },
    });
  }, [pathname]);

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(() => {
      void queryClient.invalidateQueries();
    });
    return () => subscription.remove();
  }, [queryClient]);

  useEffect(() => {
    if (!response) return;
    // Oubliée tout de suite : sinon elle rouvrirait le même écran au prochain passage ici.
    Notifications.clearLastNotificationResponse();
    const href = user && notificationHref(response.notification.request.content.data, user);
    if (!href) return;
    void queryClient.invalidateQueries();
    router.push(href);
  }, [response, user, queryClient, router]);

  return null;
}
