import { useCallback } from 'react';
import {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

/**
 * Le battement du cœur quand on ajoute un favori. Lancé par l'appui, pas par le changement d'état : le même
 * prestataire peut être dans plusieurs rangées, et les favoris arrivent aussi du serveur ; seul le cœur touché bat.
 * Avec « Réduire les animations », Reanimated saute à la fin.
 */
export function useHeartBeat() {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const beat = useCallback(() => {
    scale.set(withSequence(withTiming(1.3, { duration: 120 }), withSpring(1, { duration: 400 })));
  }, [scale]);
  return { style, beat };
}
