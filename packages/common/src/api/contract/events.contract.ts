import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { computeEventBudget } from '../../rules';
import { DEMO_PASSWORD } from '../../schemas';
import type { EventInput } from '../../types';
import { addDays } from '../../utils/dates';
import { suggestedGroups } from '../../utils/eventPlanning';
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
    await api.signUp({
      firstName: 'Awa',
      lastName: 'Test',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
    });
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
          budget: { total: null, committed: 0 },
          manualExpenses: 0,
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

    it('V2-1a : un compte prestataire ne crée pas d’événement', async () => {
      const provider = await demoProvider();
      const error = await errorOf(provider.createEvent(await eventInput()));
      expect(error).toMatchObject({ status: 403, code: 'client_account_only' });
    });
  });

  describe('budget exact (privé) et prestations souhaitées', () => {
    /** L'identifiant d'un groupe du catalogue, par slug (« cat-food » ou un UUID selon le serveur). */
    async function groupIds() {
      const categories = await h.newClient().listCategories();
      const bySlug = (slug: string) => categories.find((c) => c.slug === slug)!;
      return { categories, food: bySlug('traiteur-boissons').id, media: bySlug('photo-video').id };
    }

    it('le montant donne la fourchette ; les prestations sont enregistrées', async () => {
      const client = await signedUpClient();
      const { food, media } = await groupIds();
      const event = await client.createEvent(
        await eventInput({
          budget: undefined,
          budgetAmount: 1_234_500,
          desiredGroups: [food, media],
        }),
      );
      expect(event).toMatchObject({
        budget: '10000_20000',
        budgetAmount: 1_234_500,
        desiredGroups: [food, media],
      });
      expect((await client.getEvent(event.id)).event).toMatchObject({
        budget: '10000_20000',
        budgetAmount: 1_234_500,
        desiredGroups: [food, media],
      });
      // Le résumé de la liste porte le budget exact (vue du client seulement).
      expect((await client.listEvents())[0]!.budget).toEqual({ total: 1_234_500, committed: 0 });

      // « Je ne sais pas encore » : plus de montant, fourchette « undecided ».
      const unknown = await client.updateEvent(
        event.id,
        await eventInput({ date: event.date, budgetAmount: null, desiredGroups: [media] }),
      );
      expect(unknown).toMatchObject({
        budget: 'undecided',
        budgetAmount: null,
        desiredGroups: [media],
      });
    });

    it('sans montant ni prestations (app mobile d’avant) : groupes suggérés, montant gardé ou effacé', async () => {
      const client = await signedUpClient();
      const { categories, food } = await groupIds();
      const event = await client.createEvent(await eventInput({ budget: '5000_10000' }));
      expect(event).toMatchObject({ budget: '5000_10000', budgetAmount: null });
      expect([...event.desiredGroups].sort()).toEqual(
        [...suggestedGroups('conference', categories)].sort(),
      );

      const withAmount = await client.updateEvent(
        event.id,
        await eventInput({ date: event.date, budgetAmount: 800_000, desiredGroups: [food] }),
      );
      expect(withAmount).toMatchObject({ budget: '5000_10000', budgetAmount: 800_000 });
      // Même fourchette renvoyée par l'ancienne app : le montant et les groupes restent.
      const same = await client.updateEvent(
        event.id,
        await eventInput({ date: event.date, budget: '5000_10000' }),
      );
      expect(same).toMatchObject({ budgetAmount: 800_000, desiredGroups: [food] });
      // Autre fourchette : l'ancien montant n'est plus vrai, il est effacé.
      const other = await client.updateEvent(
        event.id,
        await eventInput({ date: event.date, budget: 'over_20000' }),
      );
      expect(other).toMatchObject({ budget: 'over_20000', budgetAmount: null });
    });

    it('refuse une sous-catégorie ou une famille inconnue', async () => {
      const client = await signedUpClient();
      const { categories } = await groupIds();
      const subCategory = categories.find((c) => c.parentId)!.id;
      for (const desiredGroups of [[subCategory], [h.id('cat-inconnue')]]) {
        const error = await errorOf(client.createEvent(await eventInput({ desiredGroups })));
        expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
      }
    });

    it('le prestataire ne voit que la fourchette, jamais le montant exact', async () => {
      const client = await signedUpClient();
      const event = await client.createEvent(
        await eventInput({ budget: undefined, budgetAmount: 1_234_500 }),
      );
      await client.addEventProvider(event.id, dakarId());
      const { sent } = await client.requestEventQuotes(event.id, { providerIds: [dakarId()] });
      const seen = await (await demoProvider()).getQuoteRequest(sent[0]!.quoteRequestId);
      expect(seen.request).toMatchObject({ budgetMin: 1_000_000, budgetMax: 2_000_000 });
      expect(JSON.stringify(seen)).not.toContain('1234500');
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

    it('un devis à un prestataire depuis la page de demande : repris de l’événement, ajouté', async () => {
      const client = await signedUpClient();
      const event = await client.createEvent(await eventInput());
      const { offerings } = await h.newClient().getProviderBySlug('saveurs-de-dakar');
      const message = 'Bonjour, nous aimerions votre buffet pour notre gala.';
      const created = await client.requestEventQuote(event.id, {
        providerId: dakarId(),
        offeringId: offerings[0]!.id,
        clientType: 'business',
        message,
      });
      expect(created).toMatchObject({
        providerId: dakarId(),
        offeringId: offerings[0]!.id,
        clientType: 'business',
        eventType: 'corporate',
        eventDate: event.date,
        eventCity: 'Paris',
        eventPostalCode: '75011',
        guestCount: 120,
        budgetMin: 300_000,
        budgetMax: 500_000,
        message,
        status: 'pending',
      });
      // Le prestataire n'y était pas : il est ajouté, avec la demande.
      const details = await client.getEvent(event.id);
      expect(details.providers).toHaveLength(1);
      expect(details.providers[0]!.status).toBe('requested');
      expect(details.providers[0]!.link.quoteRequestId).toBe(created.id);
      // La conversation est ouverte, comme pour une demande classique.
      expect((await client.getQuoteRequest(created.id)).conversationId).toBeTruthy();

      const again = await errorOf(
        client.requestEventQuote(event.id, { providerId: dakarId(), message }),
      );
      expect(again).toMatchObject({ status: 409, code: 'already_requested' });
    });

    it('invités et budget ajustables pour une demande ; refus sans trace dans l’événement', async () => {
      const { client, event } = await eventWithProviders();
      const message = 'Bonjour, seulement pour la soirée dansante, merci.';
      const created = await client.requestEventQuote(event.id, {
        providerId: sankofaId(),
        message,
        guestCount: 40,
        budgetMin: 50_000,
        budgetMax: 90_000,
      });
      expect(created).toMatchObject({ guestCount: 40, budgetMin: 50_000, budgetMax: 90_000 });
      expect(created.clientType).toBe('individual');
      const details = await client.getEvent(event.id);
      expect(details.providers.map((p) => p.status)).toEqual(['added', 'requested']);

      const unpublished = await errorOf(
        client.requestEventQuote(event.id, { providerId: unpublishedId(), message }),
      );
      expect(unpublished.status).toBeGreaterThanOrEqual(400);
      expect((await client.getEvent(event.id)).providers).toHaveLength(2);

      const short = await errorOf(
        client.requestEventQuote(event.id, { providerId: dakarId(), message: 'Trop court' }),
      );
      expect(short).toMatchObject({ status: 400, code: 'invalid_input' });

      const other = await signedUpClient();
      const hidden = await errorOf(
        other.requestEventQuote(event.id, { providerId: dakarId(), message }),
      );
      expect(hidden).toMatchObject({ status: 404, code: 'event_not_found' });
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

      // Le dernier devis est dans le détail : il compte dans l'« engagé » une fois accepté.
      expect((await client.getEvent(event.id)).providers[0]!.latestQuote).toEqual({
        totalAmount: 250_000,
        status: 'sent',
        validUntil: quote.validUntil,
      });
      // Un devis seulement reçu n'est pas engagé, ni dans le détail ni dans la liste.
      expect((await client.listEvents())[0]!.budget).toEqual({ total: null, committed: 0 });
      await client.acceptQuote(quote.id, { eventAddress: '5 rue Oberkampf, Paris' });
      const bookedDetails = await client.getEvent(event.id);
      expect(bookedDetails.providers[0]!.status).toBe('booked');
      expect(bookedDetails.providers[0]!.latestQuote).toEqual({
        totalAmount: 250_000,
        status: 'accepted',
        validUntil: quote.validUntil,
      });
      expect(bookedDetails.providers[1]!.latestQuote).toBeUndefined();
      expect(computeEventBudget(bookedDetails).committed).toBe(250_000);
      // La liste (« Mes événements ») porte aussi le budget : le devis accepté est dans l'engagé.
      const listed = (await client.listEvents()).find((e) => e.event.id === event.id)!;
      expect(listed.budget).toEqual({ total: null, committed: 250_000 });
      expect(bookedDetails.budget).toEqual(listed.budget);
      const booked = await errorOf(client.setEventProviderRetained(event.id, dakarId(), true));
      expect(booked).toMatchObject({ status: 422, code: 'already_booked' });
      const missing = await errorOf(client.setEventProviderRetained(event.id, sankofaId(), true));
      expect(missing).toMatchObject({ status: 422, code: 'no_quote_yet' });
    });
  });
}
