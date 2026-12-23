import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/** Tant que `active`, le bouton « retour » d'Android appelle `onBack` au lieu de quitter l'écran. */
export function useHardwareBack(active: boolean, onBack: () => void) {
  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [active, onBack]);
}
