import { act } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

interface ObservedEntry {
  callback: IntersectionObserverCallback;
  targets: Element[];
  rootMargin?: string;
}

/**
 * Un faux `IntersectionObserver` piloté par le test (jsdom ne calcule aucune position) : le test dit quand un
 * élément (le h1 d'une page) sort de l'écran ou y revient. À appeler en haut d'un fichier de test ; remplace
 * l'observateur de `setup.ts` (toujours « visible ») le temps de chaque test.
 * `observers` garde les options reçues (`rootMargin`), pour vérifier la hauteur retirée par l'en-tête.
 */
export function controlIntersectionObserver() {
  const observers: ObservedEntry[] = [];

  class ControlledObserver {
    private readonly entry: ObservedEntry;
    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.entry = { callback, targets: [], rootMargin: options?.rootMargin };
      observers.push(this.entry);
    }
    observe(target: Element) {
      this.entry.targets.push(target);
    }
    unobserve() {}
    disconnect() {
      this.entry.targets = [];
    }
    takeRecords() {
      return [];
    }
  }

  /** Annonce que `target` est (ou n'est plus) à l'écran. */
  function setVisible(target: Element, isIntersecting: boolean) {
    act(() => {
      for (const { callback, targets } of observers) {
        if (targets.includes(target))
          callback(
            [{ target, isIntersecting } as IntersectionObserverEntry],
            {} as IntersectionObserver,
          );
      }
    });
  }

  const original = globalThis.IntersectionObserver;
  beforeEach(() => {
    observers.length = 0;
    globalThis.IntersectionObserver = ControlledObserver as unknown as typeof IntersectionObserver;
  });
  afterEach(() => {
    globalThis.IntersectionObserver = original;
  });

  return { observers, setVisible };
}
