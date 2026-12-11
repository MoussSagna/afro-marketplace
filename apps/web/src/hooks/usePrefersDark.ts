import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-color-scheme: dark)';

/** Absent de certains environnements (jsdom des tests) : on suppose alors le thème clair. */
const hasMatchMedia = () => typeof window.matchMedia === 'function';

function subscribe(onChange: () => void) {
  if (!hasMatchMedia()) return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/**
 * Vrai si le téléphone (ou l'ordinateur) est en thème sombre, et suit les changements.
 * Le site n'a pas encore de thème sombre : seule la barre d'onglets du bas s'en sert, comme l'app
 * (qui suit le thème du téléphone par défaut).
 */
export function usePrefersDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => hasMatchMedia() && window.matchMedia(QUERY).matches,
    () => false,
  );
}
