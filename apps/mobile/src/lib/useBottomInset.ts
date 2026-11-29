import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MIN = 8;

/**
 * La marge du bas d'un pied collé au bord de l'écran : la zone sûre (indicateur d'accueil, barre
 * système), ou juste 8 px quand le clavier est ouvert (il couvre déjà cette zone : sans cela, il
 * resterait un vide entre le pied et le clavier).
 */
export function useBottomInset(): number {
  const insets = useSafeAreaInsets();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    // « Will » n'existe que sur iOS (le pied bouge en même temps que le clavier).
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () =>
      setKeyboardOpen(true),
    );
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () =>
      setKeyboardOpen(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return keyboardOpen ? MIN : Math.max(insets.bottom, MIN);
}
