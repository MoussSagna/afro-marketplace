import { useRef, useState } from 'react';

/**
 * L'écart entre un bouton de la navbar et le panneau qu'il ouvre, pour que le panneau s'ouvre toujours SOUS la
 * barre, sans la chevaucher. La navbar V2 change de hauteur (64 à 84 px selon l'écran et le défilement) : on mesure
 * la distance entre le bas du bouton et le bas de la barre à l'ouverture (+ 2 px d'air).
 * Utilisé par le menu du compte (`UserMenu`) et le menu Hamburger (`HamburgerMenu`).
 */
export function useBelowHeaderOffset(initial: number, enabled = true) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [sideOffset, setSideOffset] = useState(initial);
  const measure = (open: boolean) => {
    if (!open || !enabled) return;
    const trigger = triggerRef.current;
    const header = trigger?.closest('header');
    if (!trigger || !header) return;
    const gap = header.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom;
    setSideOffset(Math.max(0, Math.ceil(gap)) + 2);
  };
  return { triggerRef, sideOffset, measure };
}
