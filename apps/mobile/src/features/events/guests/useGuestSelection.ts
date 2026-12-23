import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';

const NONE: ReadonlySet<string> = new Set();

/**
 * La sélection de plusieurs invités, partagée entre la liste (les cases) et la barre du bas de l'écran (les
 * actions). `active` : la liste montre des cases. Le bouton « retour » d'Android quitte la sélection, pas l'écran.
 */
export function useGuestSelection() {
  const [active, setActive] = useState(false);
  const [ids, setIds] = useState(NONE);

  const start = useCallback(() => setActive(true), []);
  const stop = useCallback(() => {
    setActive(false);
    setIds(NONE);
  }, []);
  const toggle = useCallback((id: string) => {
    setIds((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);
  const select = useCallback((list: readonly string[]) => setIds(new Set(list)), []);

  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      stop();
      return true;
    });
    return () => subscription.remove();
  }, [active, stop]);

  return { active, ids, start, stop, toggle, select };
}

export type GuestSelection = ReturnType<typeof useGuestSelection>;
