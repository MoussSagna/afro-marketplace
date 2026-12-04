import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { handlers, mockDb } from '../../mocks';
import { DEMO_OTP_CODE } from '../../schemas';
import { addDays } from '../../utils/dates';
import type { ApiClient } from '../ApiClient';
import { createHttpApiClient } from '../httpApiClient';
import type { ContractHarness } from './harness';

/**
 * Le harnais des tests de contrat pour le FAUX serveur (MSW en mémoire).
 * À appeler en haut d'un fichier de test : il démarre MSW et remet la base à zéro
 * après chaque test.
 */
export function setupMockHarness(): ContractHarness {
  const server = setupServer(...handlers);
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => mockDb.reset());
  afterAll(() => server.close());

  return {
    newClient() {
      // Comme un client Supabase, ce client garde le jeton des sessions qu'il ouvre.
      let token: string | null = null;
      const client = createHttpApiClient({ getToken: () => token });
      return new Proxy(client, {
        get(target, name, receiver) {
          const value = Reflect.get(target, name, receiver) as unknown;
          if (typeof value !== 'function') return value;
          return async (...args: unknown[]) => {
            const result: unknown = await value.apply(target, args);
            if (name === 'signOut') token = null;
            if (result && typeof result === 'object' && 'token' in result && 'user' in result) {
              token = String(result.token);
            }
            return result;
          };
        },
      }) as ApiClient;
    },
    id: (seedId) => seedId,
    unknownUserId: () => 'user-inconnu',
    // Le faux serveur n'envoie pas d'email : le code est toujours celui de démo.
    lastCode: async () => DEMO_OTP_CODE,
    beforeResend: async () => {},
    async backdateBooking(bookingId) {
      const booking = mockDb.data.bookings.find((b) => b.id === bookingId)!;
      booking.eventDate = addDays(mockDb.now().toISOString().slice(0, 10), -1);
      mockDb.save();
    },
    // Le faux serveur est remis à zéro après chaque test : rien à nettoyer.
    deleteReview: async () => {},
  };
}
