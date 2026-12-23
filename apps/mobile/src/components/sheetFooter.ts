import { useSyncExternalStore, type ReactNode } from 'react';

/**
 * Le contenu du pied d'un panneau, gardé à part. @gorhom/bottom-sheet attend un COMPOSANT pour le pied : en créer un
 * nouveau à chaque changement démonterait le bouton puis le remonterait (un toucher perdu, VoiceOver qui se perd).
 * Ici le composant ne change jamais : seul son contenu est mis à jour.
 */
export function createFooterStore() {
  let content: ReactNode = null;
  const listeners = new Set<() => void>();
  return {
    get: () => content,
    set(next: ReactNode) {
      content = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function SheetFooterContent({ store }: { store: ReturnType<typeof createFooterStore> }) {
  return useSyncExternalStore(store.subscribe, store.get);
}
