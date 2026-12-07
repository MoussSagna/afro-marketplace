import { useEffect, useState } from 'react';

/**
 * Vrai quand une barre collante (`position: sticky`) est collée en haut de l'écran, sous `offsetTop` pixels
 * d'en-tête fixe. On observe un repère d'un pixel posé juste au-dessus de la barre : quand il passe sous
 * l'en-tête (et pas sous le bas de l'écran), la barre est collée. `IntersectionObserver` : pas de calcul à
 * chaque pixel de défilement. Renvoie `[ref du repère, collée ?]`.
 */
export function useStuck(offsetTop: number) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry) setStuck(!entry.isIntersecting && entry.boundingClientRect.top < offsetTop + 1);
      },
      { rootMargin: `-${offsetTop}px 0px 0px 0px` },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, offsetTop]);

  return [setNode, stuck] as const;
}
