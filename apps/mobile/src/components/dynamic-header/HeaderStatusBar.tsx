import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useAnimatedReaction } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useColorSchemeName } from '@/theme/useTheme';
import type { DynamicHeaderState } from './useDynamicHeader';

/** Le voile du header est assez opaque : l'heure et la batterie passent à la couleur du thème. */
export const STATUS_BAR_SWITCH = 0.25;

/**
 * L'heure et la batterie au-dessus d'une photo sombre : blanches sur la photo, puis à la couleur du
 * thème quand le voile du header est là (sinon du blanc sur crème, illisible). Seul ce petit composant se
 * re-rend, et seulement au passage du seuil : le défilement reste sur le fil des animations.
 */
export function HeaderStatusBar({ progress }: Pick<DynamicHeaderState, 'progress'>) {
  const scheme = useColorSchemeName();
  const [veiled, setVeiled] = useState(false);
  useAnimatedReaction(
    () => progress.value > STATUS_BAR_SWITCH,
    (now, before) => {
      if (now !== before) scheduleOnRN(setVeiled, now);
    },
  );
  return <StatusBar style={veiled && scheme === 'light' ? 'dark' : 'light'} />;
}
