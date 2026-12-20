import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createRequestCounter } from './requestCounter';

describe('createRequestCounter', () => {
  it('compte les composants inscrits et les retire quand ils disparaissent', () => {
    const { useStore, useRequest } = createRequestCounter();
    const first = renderHook(() => useRequest(true));
    const second = renderHook(() => useRequest(true));
    expect(useStore.getState().requests).toBe(2);

    first.unmount();
    expect(useStore.getState().requests).toBe(1);
    second.unmount();
    expect(useStore.getState().requests).toBe(0);
  });

  it('ne compte pas un composant désactivé, et suit le changement', () => {
    const { useStore, useRequest } = createRequestCounter();
    const hook = renderHook(({ enabled }) => useRequest(enabled), {
      initialProps: { enabled: false },
    });
    expect(useStore.getState().requests).toBe(0);

    hook.rerender({ enabled: true });
    expect(useStore.getState().requests).toBe(1);
    hook.rerender({ enabled: false });
    expect(useStore.getState().requests).toBe(0);
  });

  it('ne descend jamais sous zéro', () => {
    const { useStore } = createRequestCounter();
    useStore.getState().release();
    expect(useStore.getState().requests).toBe(0);
  });

  it('chaque compteur est indépendant', () => {
    const a = createRequestCounter();
    const b = createRequestCounter();
    a.useStore.getState().request();
    expect(b.useStore.getState().requests).toBe(0);
  });
});
