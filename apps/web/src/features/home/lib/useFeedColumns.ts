import { useSyncExternalStore } from 'react';
import { FEED_BREAKPOINTS, feedColumnsFor } from './masonry';

/** Sans `matchMedia` (tests jsdom), on prend la grille d'un ordinateur. */
const FALLBACK_COLUMNS = 4;

const queries = () =>
  FEED_BREAKPOINTS.filter((b) => b.minWidth > 0).map((b) =>
    window.matchMedia(`(min-width: ${b.minWidth}px)`),
  );

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  // On n'écoute que les changements de palier (pas chaque pixel de redimensionnement).
  const lists = queries();
  lists.forEach((list) => list.addEventListener('change', onChange));
  return () => lists.forEach((list) => list.removeEventListener('change', onChange));
}

function getSnapshot() {
  if (typeof window.matchMedia !== 'function') return FALLBACK_COLUMNS;
  return feedColumnsFor(window.innerWidth);
}

/** Le nombre de colonnes du feed pour la largeur actuelle de l'écran (2 à 5). */
export function useFeedColumns(): number {
  return useSyncExternalStore(subscribe, getSnapshot, () => FALLBACK_COLUMNS);
}
