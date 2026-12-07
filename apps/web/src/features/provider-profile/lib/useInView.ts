import { useEffect, useState } from 'react';

/**
 * Vrai tant que l'élément est à l'écran, avec `IntersectionObserver` : le navigateur prévient au passage,
 * sans calcul à chaque pixel de défilement, et il tient compte des changements de taille d'écran.
 *
 * `rootMargin` réduit la zone observée : avec « -64px 0px 0px 0px », un élément passé sous l'en-tête fixe de
 * 64 px compte comme sorti. Renvoie `[ref, inView]` : `ref` se pose sur l'élément (ref « callback »).
 * Sans `IntersectionObserver` (très vieux navigateur) : toujours visible.
 */
export function useInView<T extends Element>(rootMargin = '0px') {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin]);

  return [setNode, inView] as const;
}
