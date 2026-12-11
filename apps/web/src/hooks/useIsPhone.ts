import { useSyncExternalStore } from 'react';

/** Sous le point de rupture `md` de Tailwind (768 px) : la vue « téléphone » du site. */
export const PHONE_QUERY = '(max-width: 767.98px)';

/** Absent de certains environnements (jsdom des tests) : on suppose alors un ordinateur. */
const hasMatchMedia = () => typeof window.matchMedia === 'function';

function subscribe(onChange: () => void) {
  if (!hasMatchMedia()) return () => {};
  const media = window.matchMedia(PHONE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/**
 * Vrai sur téléphone (moins de 768 px), et suit les changements (rotation, fenêtre redimensionnée).
 * À réserver aux cas où le CONTENU change, pas seulement la mise en page (là, les classes `md:` suffisent) :
 * par exemple « Mon compte », qui montre un accueil façon app sur téléphone et la première rubrique ailleurs.
 */
export function useIsPhone(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => hasMatchMedia() && window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}
