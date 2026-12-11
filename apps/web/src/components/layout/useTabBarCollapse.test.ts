import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useTabBarCollapse } from './useTabBarCollapse';

function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

describe('useTabBarCollapse : la barre se rétracte en descendant (comme l’app)', () => {
  afterEach(() => scrollTo(0));

  it('dépliée au départ, rétractée en descendant, dépliée en remontant', () => {
    const { result } = renderHook(() => useTabBarCollapse('index'));
    expect(result.current.collapsed).toBe(false);

    scrollTo(200);
    expect(result.current.collapsed).toBe(true);

    scrollTo(150);
    expect(result.current.collapsed).toBe(false);
  });

  it('ignore les petits mouvements, mais les additionne', () => {
    const { result } = renderHook(() => useTabBarCollapse('index'));
    scrollTo(200);
    expect(result.current.collapsed).toBe(true);

    // Remonter de 5 px puis encore de 5 px : 10 px au total depuis la dernière décision.
    scrollTo(195);
    expect(result.current.collapsed).toBe(true);
    scrollTo(190);
    expect(result.current.collapsed).toBe(false);
  });

  it('toujours dépliée dans les 40 px du haut', () => {
    const { result } = renderHook(() => useTabBarCollapse('index'));
    scrollTo(200);
    expect(result.current.collapsed).toBe(true);
    scrollTo(30);
    expect(result.current.collapsed).toBe(false);
  });

  it('se redéplie en changeant d’onglet ou avec expand()', () => {
    const { result, rerender } = renderHook(({ tab }) => useTabBarCollapse(tab), {
      initialProps: { tab: 'index' },
    });
    scrollTo(200);
    expect(result.current.collapsed).toBe(true);

    rerender({ tab: 'favoris' });
    expect(result.current.collapsed).toBe(false);

    scrollTo(400);
    expect(result.current.collapsed).toBe(true);
    act(() => result.current.expand());
    expect(result.current.collapsed).toBe(false);
  });
});
