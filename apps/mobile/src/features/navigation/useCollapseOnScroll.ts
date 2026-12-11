import { scrollDecision } from '@afro/common';
import { useCallback, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useTabBarStore } from './tabBarStore';

/**
 * La décision (seuils de 40 px et 8 px) est partagée avec le site : `scrollDecision` de `@afro/common`
 * (`utils/tabBar.ts`). Ré-exportée ici pour les imports existants.
 */
export { scrollDecision };

/**
 * À brancher sur le `onScroll` d'une ScrollView ou d'une FlatList d'un onglet :
 * on descend → la barre se rétracte en rond ; on remonte → elle revient.
 */
export function useCollapseOnScroll() {
  const lastY = useRef(0);
  return useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    const decision = scrollDecision(lastY.current, y);
    if (decision === null) return;
    lastY.current = y;
    const { collapsed, collapse, expand } = useTabBarStore.getState();
    if (decision === 'collapse' && !collapsed) collapse();
    if (decision === 'expand' && collapsed) expand();
  }, []);
}
