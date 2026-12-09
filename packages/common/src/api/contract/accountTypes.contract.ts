import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed';
import type { CreateQuoteRequestInput, EventInput } from '../../types';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import type { ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

/**
 * V2-1a : un compte est CLIENT ou PRESTATAIRE, jamais les deux. Le SERVEUR refuse (403) ce qui est
 * réservé à l'autre type de compte : cacher les boutons dans les apps ne suffit pas.
 * Rien n'est créé : ces scénarios ne laissent pas de trace dans la base.
 */
export function accountTypesContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const sankofaId = () => h.id(seed.providers.find((p) => p.slug === 'studio-sankofa')!.id);
  const farDate = () =>
    addDays(new Date().toISOString().slice(0, 10), 300 + Math.floor(Math.random() * 200));

  async function signedIn(seedUserId: string): Promise<ApiClient> {
    const api = h.newClient();
    await api.signInAsDemo(h.id(seedUserId));
    return api;
  }

  describe('le type de compte', () => {
    it('cliente, prestataire, admin (à part) : ce que renvoie getMe', async () => {
      await expect((await signedIn('user-aissatou')).getMe()).resolves.toMatchObject({
        accountType: 'client',
        isAdmin: false,
      });
      await expect((await signedIn('user-saveurs-de-dakar')).getMe()).resolves.toMatchObject({
        accountType: 'provider',
        isAdmin: false,
      });
      await expect((await signedIn('user-admin')).getMe()).resolves.toMatchObject({
        isAdmin: true,
      });
    });
  });

  describe('un compte prestataire n’a pas accès au côté client', () => {
    it('demander un devis : 403', async () => {
      const provider = await signedIn('user-saveurs-de-dakar');
      const input: CreateQuoteRequestInput = {
        providerId: sankofaId(),
        clientType: 'individual',
        eventType: 'birthday',
        eventDate: farDate(),
        eventCity: 'Paris',
        eventPostalCode: '75011',
        guestCount: 40,
        message: 'Bonjour, je prépare un anniversaire, pouvez-vous me faire un devis ?',
      };
      const error = await errorOf(provider.createQuoteRequest(input));
      expect(error).toMatchObject({ status: 403, code: 'client_account_only' });
    });

    it('créer un événement : 403', async () => {
      const provider = await signedIn('user-saveurs-de-dakar');
      const input: EventInput = {
        type: 'birthday',
        name: 'Anniversaire',
        date: farDate(),
        city: 'Paris',
        postalCode: '75011',
        guestCount: 30,
        budget: '1000_3000',
      };
      const error = await errorOf(provider.createEvent(input));
      expect(error).toMatchObject({ status: 403, code: 'client_account_only' });
    });

    it('ajouter un favori : 403', async () => {
      const provider = await signedIn('user-saveurs-de-dakar');
      const error = await errorOf(provider.addFavorite(sankofaId()));
      expect(error).toMatchObject({ status: 403, code: 'client_account_only' });
    });
  });

  describe('un compte client n’a pas accès au côté prestataire', () => {
    it('créer un profil prestataire : 403', async () => {
      const client = await signedIn('user-aissatou');
      const error = await errorOf(client.startProviderOnboarding());
      expect(error).toMatchObject({ status: 403, code: 'provider_account_only' });
      const none = await errorOf(client.getMyProviderProfile());
      expect(none).toMatchObject({ status: 404, code: 'no_provider_profile' });
    });
  });
}
