import type { ReactNode } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { appearDelay } from './appearDelay';

/**
 * Une carte de liste qui apparaît en montant un peu, comme dans les résultats du site.
 * Seulement les premières : les suivantes arrivent pendant le défilement, une attente y ferait des trous.
 * Avec « Réduire les animations », Reanimated les montre directement.
 */
export function AppearItem({ index, children }: { index: number; children: ReactNode }) {
  const delay = appearDelay(index);
  return (
    <Animated.View
      entering={
        delay === null
          ? undefined
          : FadeInDown.duration(300)
              .delay(delay)
              .withInitialValues({ transform: [{ translateY: 16 }] })
      }
    >
      {children}
    </Animated.View>
  );
}
