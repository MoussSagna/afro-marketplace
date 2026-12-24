import { useApiClient } from '@afro/common';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { isPushAvailable, registerPhone } from './push';

/**
 * L'autorisation du téléphone pour les notifications.
 * - `blocked` : le téléphone peut en recevoir, mais ne l'a pas (ou plus) autorisé ;
 * - `ask()` : la question du système. iOS ne la pose qu'UNE fois ; ensuite, seuls les réglages du téléphone
 *   changent la réponse (`canAsk` devient faux).
 */
export function usePushPermission() {
  const api = useApiClient();
  const [permission, setPermission] = useState<{ granted: boolean; canAskAgain: boolean }>();

  // Relue au retour dans l'app : la personne revient peut-être des réglages du téléphone.
  useEffect(() => {
    if (!isPushAvailable()) return;
    const read = () => void Notifications.getPermissionsAsync().then(setPermission, () => {});
    read();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') read();
    });
    return () => subscription.remove();
  }, []);

  // Autorisé (ici ou dans les réglages) : le téléphone est enregistré tout de suite.
  const granted = permission?.granted ?? false;
  useEffect(() => {
    if (granted) void registerPhone(api);
  }, [api, granted]);

  const ask = useCallback(async () => {
    if (!isPushAvailable()) return;
    if (Platform.OS === 'android') {
      // Android 13 et plus ne pose la question que s'il existe un « canal » de notifications.
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Wenzee',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    setPermission(await Notifications.requestPermissionsAsync());
  }, []);

  return {
    blocked: permission !== undefined && !granted,
    canAsk: permission?.canAskAgain ?? false,
    ask,
    openSettings: () => void Linking.openSettings(),
  };
}
