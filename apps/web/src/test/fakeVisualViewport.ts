import { act } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

/**
 * Simule `window.visualViewport` (absent de jsdom) pour tester le « clavier ouvert » : `resizeViewport(h)`
 * change la hauteur visible et prévient les abonnés, comme quand le clavier du téléphone monte ou descend.
 */
export function fakeVisualViewport(initial = { width: 390, height: 844 }) {
  const viewport = Object.assign(new EventTarget(), { ...initial });
  beforeEach(() => {
    viewport.width = initial.width;
    viewport.height = initial.height;
    vi.stubGlobal('visualViewport', viewport);
  });
  afterEach(() => vi.unstubAllGlobals());

  return {
    resizeViewport(height: number, width = viewport.width) {
      act(() => {
        viewport.height = height;
        viewport.width = width;
        viewport.dispatchEvent(new Event('resize'));
      });
    },
  };
}
