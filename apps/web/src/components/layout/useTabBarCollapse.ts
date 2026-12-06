import { scrollDecision } from '@afro/common';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * La rétraction de la barre d'onglets du bas, comme `useCollapseOnScroll` de l'app mobile :
 * on descend → rond ; on remonte (ou on revient en haut) → dépliée. Mêmes seuils (`scrollDecision`, @afro/common) ;
 * sur le site, c'est la fenêtre qui défile (dans l'app, la liste de chaque écran).
 * `tabKey` : l'onglet actif ; en changer redéplie toujours la barre (comme dans l'app).
 */
export function useTabBarCollapse(tabKey: string) {
  const [collapsed, setCollapsed] = useState(false);
  const lastY = useRef(0);

  // Changer d'onglet redéplie la barre (ajustement pendant le rendu, sans effet en cascade).
  const [previousTab, setPreviousTab] = useState(tabKey);
  if (previousTab !== tabKey) {
    setPreviousTab(tabKey);
    setCollapsed(false);
  }

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const decision = scrollDecision(lastY.current, y);
      if (decision === null) return; // les petits mouvements s'additionnent
      lastY.current = y;
      setCollapsed(decision === 'collapse');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const expand = useCallback(() => setCollapsed(false), []);
  return { collapsed, expand };
}
