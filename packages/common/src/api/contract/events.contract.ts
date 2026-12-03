import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { DEMO_PASSWORD } from '../../schemas';
import type { EventInput } from '../../types';
import { addDays } from '../../utils/dates';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Planificateur d'événements (S8). Chaque scénario part d'un client NEUF (aucun événement),
 * qui ajoute Saveurs de Dakar et Studio Sankofa (prestataires de démo publiés).
 */
export function eventsContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const bySlug = (slug: string) => seed.providers.find((p) => p.slug === slug)!;
  const dakarId = () => h.id(bySlug('saveurs-de-dakar').id);
  const sankofaId = () => h.id(bySlug('studio-sankofa').id);
  const unpublishedId = () => h.id(seed.providers.find((p) => p.status !== 'published')!.id);

  async function signedUpClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('evt');
    await api.signUp({ firstName: 'Awa', email, password: DEMO_PASSWORD, acceptTerms: true });
    await api.verifyOtp({ email, code: await h.lastCode(email), purpose: 'sign-up' });
    return api;
  }

  async function demoProvider(): Promise<ApiClient> {
    const api = h.newClient();
    await api.signInAsDemo(h.id('user-saveurs-de-dakar'));
    return api;
  }

  /** Une date libre chez les deux prestataires, loin dans le futur. */
  async function freeDate(): Promise<string> {
    const from = addDays(today(), 120 + Math.floor(Math.random() * 400));
    const range = { from, to: addDays(from, 30) };
    const taken = new Set([
      ...(await h.newClient().listUnavailableDates(dakarId(), range)),
      ...(await h.newClient().listUnavailableDates(sankofaId(), range)),
    ]);
    for (let day = from; ; day = addDays(day, 1)) if (!taken.has(day)) return day;
  }

  const eventInput = async (extra: Partial<EventInput> = {}): Promise<EventInput> => ({
    type: 'conference',
    name: 'Soirée de gala',
    date: await freeDate(),
    city: 'Paris',
    postalCode: '75011',
    guestCount: 120,
    budget: '3000_5000',
    description: 'Ambiance afro-chic.',
    ...extra,
  });

  /** Un client neuf avec un événement contenant Saveurs de Dakar et Studio Sankofa. */
  async function eventWithProviders() {
    const client = await signedUpClient();
    const event = await client.createEvent(await eventInput());
    await client.addEventProvider(event.id, dakarId());
    await client.addEventProvider(event.id, sankofaId());
    return { client, event };
  }

  describe('mes événements', () => {
    it('créer, lister, lire et modifier', async () => {
      const client = await signedUpClient();
      const input = await eventInput();
      const event = await client.createEvent(input);
      expect(event).toMatchObject({
        type: 'conference',
        name: 'Soirée de gala',
        date: input.date,
        city: 'Paris',
        postalCode: '75011',
        guestCount: 120,
        budget: '3000_5000',
        description: 'Ambiance afro-chic.',
      });
      expect(event.deletedAt).toBeUndefined();

      const list = await client.listEvents();
      expect(list).toEqual([
        {
          event,
          providerIds: [],
          status: 'preparation',
          counts: { providers: 0, requested: 0, received: 0, retained: 0 },
        },
      ]);
      expect((await client.getEvent(event.id)).providers).toEqual([]);

      const { budget: _budget, ...withoutBudget } = input;
      const updated = await client.updateEvent(event.id, { ...withoutBudget, name: 'Gala 2027' });
      expect(updated).toMatchObject({ id: event.id, name: 'Gala 2027' });
      expect(updated.budget).toBeUndefined();
    });

    it('refuse une date passée ; un événement n’est visible que par son client', async () => {
      const client = await signedUpClient();
      const past = await errorOf(
        client.createEvent(await eventInput({ date: addDays(today(), -1) })),
      );
      expect(past).toMatchObject({ status: 422, code: 'date_in_past' });

      const event = await client.createEvent(await eventInput());
      const moved = await errorOf(
        client.updateEvent(event.id, await eventInput({ date: addDays(today(), -3) })),
      );
      expect(moved).toMatchObject({ status: 422, code: 'date_in_past' });

      const stranger = await signedUpClient();
      expect(await stranger.listEvents()).toEqual([]);
      const otherInput = await eventInput();
      for (const attempt of [
        () => stranger.getEvent(event.id),
        () => stranger.updateEvent(event.id, otherInput),
        () => stranger.deleteEvent(event.id),
        () => stranger.addEventProvider(event.id, dakarId()),
      ]) {
        expect(await errorOf(attempt())).toMatchObject({ status: 404, code: 'event_not_found' });
      }
      const anonymous = await errorOf(h.newClient().listEvents());
      expect(anonymous).toMatchObject({ status: 401, code: 'unauthenticated' });
    });

    it('supprimer puis « Annuler » (suppression douce)', async () => {
      const client = await signedUpClient();
      const event = await client.createEvent(await eventInput());
      await client.deleteEvent(event.id);
      expect(await client.listEvents()).toEqual([]);
      expect(await errorOf(client.getEvent(event.id))).toMatchObject({ status: 404 });
      expect(await errorOf(client.deleteEvent(event.id))).toMatchObject({
        status: 404,
        code: 'event_not_found',
      });

      const restored = await client.restoreEvent(event.id);
      expect(restored.id).toBe(event.id);
      expect(restored.deletedAt).toBeUndefined();
      expect((await client.listEvents()).map((e) => e.event.id)).toEqual([event.id]);
    });
  });

  describe('les prestataires d’un événement', () => {
    it('ajouter et retirer ; pas de doublon, seulement des prestataires publiés', async () => {
      const { client, event } = await eventWithProviders();
      const details = await client.getEvent(event.id);
      expect(details.providerIds).toEqual([dakarId(), sankofaId()]);
      expect(details.providers.map((p) => [p.provider.id, p.status])).toEqual([
        [dakarId(), 'added'],
        [sankofaId(), 'added'],
      ]);
      expect(details.providers[0]!.link).toMatchObject({ eventId: event.id, retained: false });
      expect(details.counts).toEqual({ providers: 2, requested: 0, received: 0, retained: 0 });

      const twice = await errorOf(client.addEventProvider(event.id, dakarId()));
      expect(twice).toMatchObject({ status: 409, code: 'already_added' });
      const hidden = await errorOf(client.addEventProvider(event.id, unpublishedId()));
      expect(hidden).toMatchObject({ status: 404, code: 'provider_not_found' });

      await client.removeEventProvider(event.id, sankofaId());
      expect((await client.getEvent(event.id)).providerIds).toEqual([dakarId()]);
      const gone = await errorOf(client.removeEventProvider(event.id, sankofaId()));
      expect(gone).toMatchObject({ status: 404, code: 'event_provider_not_found' });
    });

    it('un prestataire ne s’ajoute pas lui-même', async () => {
      const provider = await demoProvider();
      const event = await provider.createEvent(await eventInput());
      try {
        const own = await errorOf(provider.addEventProvider(event.id, dakarId()));
        expect(own).toMatchObject({ status: 403, code: 'own_provider' });
      } finally {
        await provider.deleteEvent(event.id);
      }
    });
  });

  describe('demander les devis et retenir', () => {
    it('une vraie demande par prestataire, avec les infos de l’événement', async () => {
      const { client, event } = await eventWithProviders();
      const result = await client.requestEventQuotes(event.id, {
        providerIds: [dakarId(), sankofaId(), dakarId(), unpublishedId()],
        message: 'Merci !',
      });
      expect(result.sent.map((s) => s.providerId)).toEqual([dakarId(), sankofaId()]);
      expect(result.failed).toEqual([
        {
          providerId: unpublishedId(),
          code: 'not_in_event',
          message: 'Ce prestataire n’est pas dans l’événement.',
        },
      ]);

      const { request } = await client.getQuoteRequest(result.sent[0]!.quoteRequestId);
      expect(request).toMatchObject({
        providerId: dakarId(),
        eventType: 'corporate',
        eventDate: event.date,
        eventCity: 'Paris',
        eventPostalCode: '75011',
        guestCount: 120,
        budgetMin: 300_000,
        budgetMax: 500_000,
        status: 'pending',
      });
      expect(request.message).toContain('« Soirée de gala »');
      expect(request.message).toContain('Merci !');

      const details = await client.getEvent(event.id);
      expect(details.status).toBe('quotes');
      expect(details.providers.map((p) => p.status)).toEqual(['requested', 'requested']);
      expect(details.providers[0]!.link.quoteRequestId).toBe(result.sent[0]!.quoteRequestId);
      expect(details.counts).toEqual({ providers: 2, requested: 2, received: 0, retained: 0 });

      const again = await client.requestEventQuotes(event.id, { providerIds: [dakarId()] });
      expect(again).toEqual({
        sent: [],
        failed: [
          {
            providerId: dakarId(),
            code: 'already_requested',
            message: 'Une demande de devis est déjà en cours.',
          },
        ],
      });
    });

    it('retenir après le devis reçu, plus une fois le devis accepté', async () => {
      const { client, event } = await eventWithProviders();
      const early = await errorOf(client.setEventProviderRetained(event.id, dakarId(), true));
      expect(early).toMatchObject({ status: 422, code: 'no_quote_yet' });

      const { sent } = await client.requestEventQuotes(event.id, { providerIds: [dakarId()] });
      const provider = await demoProvider();
      const quote = await provider.createQuote({
        quoteRequestId: sent[0]!.quoteRequestId,
        lines: [{ label: 'Buffet', quantity: 1, unitPrice: 250_000 }],
        depositRate: 30,
        validUntil: addDays(today(), 15),
      });
      expect((await client.getEvent(event.id)).providers[0]!.status).toBe('received');

      const retained = await client.setEventProviderRetained(event.id, dakarId(), true);
      expect(retained).toMatchObject({ providerId: dakarId(), retained: true });
      const details = await client.getEvent(event.id);
      expect(details.providers[0]!.status).toBe('retained');
      expect(details.counts.retained).toBe(1);
      expect(await client.setEventProviderRetained(event.id, dakarId(), false)).toMatchObject({
        retained: false,
      });

      await client.acceptQuote(quote.id, { eventAddress: '5 rue Oberkampf, Paris' });
      expect((await client.getEvent(event.id)).providers[0]!.status).toBe('booked');
      const booked = await errorOf(client.setEventProviderRetained(event.id, dakarId(), true));
      expect(booked).toMatchObject({ status: 422, code: 'already_booked' });
      const missing = await errorOf(client.setEventProviderRetained(event.id, sankofaId(), true));
      expect(missing).toMatchObject({ status: 422, code: 'no_quote_yet' });
    });
  });
}
