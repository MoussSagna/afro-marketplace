import {
  ApiClientProvider,
  MESSAGING_REFRESH_MS,
  queryKeys,
  useMessagingLive,
  type ApiClient,
} from '@afro/common';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

/** Un ApiClient minimal : seule l'opération de temps réel compte ici. */
function setup(subscribeToMessaging: ApiClient['subscribeToMessaging']) {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const api = { subscribeToMessaging } as ApiClient;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider client={api}>{children}</ApiClientProvider>
    </QueryClientProvider>
  );
  return { invalidate, ...renderHook(() => useMessagingLive(), { wrapper }) };
}

describe('useMessagingLive (messagerie en temps réel)', () => {
  it('avec Supabase : plus de rafraîchissement régulier, la messagerie se recharge à chaque message', () => {
    let notify = () => {};
    const unsubscribe = vi.fn();
    const { result, invalidate, unmount } = setup((onChange) => {
      notify = onChange;
      return unsubscribe;
    });
    expect(result.current()).toBe(false);

    notify();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.conversations.all });

    unmount();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  it('avec le faux serveur : on redemande toutes les 7 secondes', () => {
    const { result } = setup(() => null);
    expect(result.current()).toBe(MESSAGING_REFRESH_MS);
  });
});
