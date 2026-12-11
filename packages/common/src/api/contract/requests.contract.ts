import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { MASKED_CONTACT_PLACEHOLDER } from '../../rules/contactMasking';
import { DEMO_PASSWORD } from '../../schemas';
import type { ConversationAction, CreateQuoteRequestInput } from '../../types';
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
 * Demandes de devis et messagerie (S5). Le client est un compte NEUF à chaque scénario ;
 * le prestataire est celui de démo (Saveurs de Dakar), qui reçoit donc de nouvelles demandes.
 */
export function requestsContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const seedProvider = (slug: string) => seed.providers.find((p) => p.slug === slug)!;
  const dakarId = () => h.id(seedProvider('saveurs-de-dakar').id);

  async function newClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('client');
    await api.signUp({
      firstName: 'Binta',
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

  /** Une date libre chez Saveurs de Dakar, loin dans le futur (pas de conflit avec la démo). */
  async function freeDate(): Promise<string> {
    const from = addDays(today(), 120 + Math.floor(Math.random() * 400));
    const taken = new Set(
      await h.newClient().listUnavailableDates(dakarId(), { from, to: addDays(from, 30) }),
    );
    for (let day = from; ; day = addDays(day, 1)) if (!taken.has(day)) return day;
  }

  async function input(extra: Partial<CreateQuoteRequestInput> = {}) {
    return {
      providerId: dakarId(),
      clientType: 'individual',
      eventType: 'birthday',
      eventDate: await freeDate(),
      eventCity: 'Paris',
      eventPostalCode: '75011',
      guestCount: 40,
      message: 'Bonjour, je prépare un anniversaire pour ma mère, pouvez-vous me faire un devis ?',
      ...extra,
    } satisfies CreateQuoteRequestInput;
  }

  /** Un client neuf qui vient d'envoyer une demande à Saveurs de Dakar. */
  async function newRequest(extra: Partial<CreateQuoteRequestInput> = {}) {
    const client = await newClient();
    const request = await client.createQuoteRequest(await input(extra));
    const { conversationId } = await client.getQuoteRequest(request.id);
    return { client, request, conversationId, provider: await demoProvider() };
  }

  describe('créer une demande (C1)', () => {
    it('crée la demande en attente, visible des deux côtés, avec sa conversation', async () => {
      const { client, request, conversationId, provider } = await newRequest();
      expect(request).toMatchObject({ status: 'pending', providerId: dakarId(), guestCount: 40 });
      const days = (Date.parse(request.expiresAt) - Date.parse(request.createdAt)) / 86_400_000;
      expect(days).toBeCloseTo(7, 1);

      const mine = await client.listQuoteRequests('client');
      expect(mine).toHaveLength(1);
      expect(mine[0]).toMatchObject({
        request: { id: request.id },
        provider: { slug: 'saveurs-de-dakar' },
        client: { firstName: 'Binta' },
        conversationId,
      });
      expect(await client.listQuoteRequests('provider')).toEqual([]);

      const received = await provider.listQuoteRequests('provider');
      expect(received.map((r) => r.request.id)).toContain(request.id);
      const details = await provider.getQuoteRequest(request.id);
      expect(details).toMatchObject({ quotes: [], conversationId });
      expect(details.booking).toBeUndefined();
    });

    it('le message de la demande ouvre la conversation, coordonnées masquées (règle n° 7)', async () => {
      const { client, conversationId } = await newRequest({
        message: 'Bonjour ! Appelez-moi au 06 12 34 56 78 ou écrivez à binta@mail.fr, merci.',
      });
      const [first] = await client.listMessages(conversationId);
      expect(first).toMatchObject({ kind: 'text', hasMaskedContent: true });
      expect(first!.body).toBe(
        `Bonjour ! Appelez-moi au ${MASKED_CONTACT_PLACEHOLDER} ou écrivez à ${MASKED_CONTACT_PLACEHOLDER}, merci.`,
      );
    });

    it('sans session : 401', async () => {
      const error = await errorOf(h.newClient().createQuoteRequest(await input()));
      expect(error).toMatchObject({ status: 401, code: 'unauthenticated' });
    });

    it('refuse une saisie invalide', async () => {
      const client = await newClient();
      const error = await errorOf(
        client.createQuoteRequest(await input({ message: 'Trop court' })),
      );
      expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('refuse de s’envoyer une demande à soi-même (règle n° 4)', async () => {
      const provider = await demoProvider();
      const error = await errorOf(provider.createQuoteRequest(await input()));
      expect(error).toMatchObject({ status: 403, code: 'own_provider' });
    });

    it('refuse une date passée, trop lointaine ou déjà prise (règle n° 3)', async () => {
      const client = await newClient();
      const past = await errorOf(client.createQuoteRequest(await input({ eventDate: today() })));
      expect(past).toMatchObject({ status: 422, code: 'date_in_past' });
      const far = await errorOf(
        client.createQuoteRequest(await input({ eventDate: addDays(today(), 800) })),
      );
      expect(far).toMatchObject({ status: 422, code: 'date_too_far' });

      const [taken] = await h
        .newClient()
        .listUnavailableDates(dakarId(), { from: addDays(today(), 1), to: addDays(today(), 90) });
      const unavailable = await errorOf(
        client.createQuoteRequest(await input({ eventDate: taken })),
      );
      expect(unavailable).toMatchObject({ status: 409, code: 'provider_unavailable' });
    });

    it('refuse un prestataire inconnu ou non publié', async () => {
      const client = await newClient();
      const unknown = await errorOf(
        client.createQuoteRequest(await input({ providerId: h.unknownUserId() })),
      );
      expect(unknown).toMatchObject({ status: 404, code: 'provider_not_found' });
      const draft = await errorOf(
        client.createQuoteRequest(
          await input({ providerId: h.id(seedProvider('saveurs-du-benin').id) }),
        ),
      );
      expect(draft).toMatchObject({ status: 409, code: 'provider_not_public' });
    });
  });

  describe('lire une demande', () => {
    it('404 pour la demande d’un autre (on ne dit pas qu’elle existe)', async () => {
      const { request } = await newRequest();
      const stranger = await newClient();
      const error = await errorOf(stranger.getQuoteRequest(request.id));
      expect(error).toMatchObject({ status: 404, code: 'quote_request_not_found' });
    });
  });

  describe('décliner et annuler', () => {
    it('le prestataire décline avec un motif ; la conversation se ferme', async () => {
      const { client, request, conversationId, provider } = await newRequest();
      const byClient = await errorOf(client.declineQuoteRequest(request.id, { reason: 'Non' }));
      expect(byClient).toMatchObject({ status: 403, code: 'forbidden' });

      const declined = await provider.declineQuoteRequest(request.id, { reason: 'Déjà complet' });
      expect(declined).toMatchObject({ status: 'declined', declineReason: 'Déjà complet' });
      const messages = await client.listMessages(conversationId);
      expect(messages.at(-1)).toMatchObject({
        kind: 'system',
        body: 'Demande déclinée par le prestataire. Motif : Déjà complet',
      });

      const closed = await errorOf(client.sendMessage(conversationId, { body: 'Dommage !' }));
      expect(closed).toMatchObject({ status: 409, code: 'conversation_closed' });
      const twice = await errorOf(provider.declineQuoteRequest(request.id, { reason: 'Encore' }));
      expect(twice).toMatchObject({ status: 409, code: 'invalid_status' });
    });

    it('le client annule sa demande', async () => {
      const { client, request, provider } = await newRequest();
      const byProvider = await errorOf(provider.cancelQuoteRequest(request.id));
      expect(byProvider).toMatchObject({ status: 403, code: 'forbidden' });
      expect((await client.cancelQuoteRequest(request.id)).status).toBe('cancelled');
      const twice = await errorOf(client.cancelQuoteRequest(request.id));
      expect(twice).toMatchObject({ status: 409, code: 'invalid_status' });
    });
  });

  describe('messagerie', () => {
    it('échange de messages, non-lus et lecture', async () => {
      const { client, request, conversationId, provider } = await newRequest();
      const summaryOf = async (api: ApiClient, side: 'client' | 'provider') =>
        (await api.listConversations(side)).find((c) => c.conversation.id === conversationId)!;

      // Le message de la demande : non lu pour le prestataire.
      expect((await summaryOf(provider, 'provider')).unreadCount).toBe(1);
      expect((await summaryOf(client, 'client')).unreadCount).toBe(0);

      const reply = await provider.sendMessage(conversationId, { body: 'Avec plaisir !' });
      expect(reply).toMatchObject({
        kind: 'text',
        body: 'Avec plaisir !',
        hasMaskedContent: false,
      });
      const clientView = await summaryOf(client, 'client');
      expect(clientView).toMatchObject({
        unreadCount: 1,
        providerName: 'Saveurs de Dakar',
        lastMessage: { id: reply.id },
      });
      // Le prestataire a répondu : le délai de 7 jours repart.
      const after = (await client.getQuoteRequest(request.id)).request;
      expect(Date.parse(after.expiresAt)).toBeGreaterThanOrEqual(Date.parse(request.expiresAt));

      await client.markConversationRead(conversationId);
      expect((await summaryOf(client, 'client')).unreadCount).toBe(0);
      const messages = await client.listMessages(conversationId);
      expect(messages.map((m) => m.body)).toEqual([request.message, 'Avec plaisir !']);
      expect(messages[1]!.readAt).toBeDefined();
    });

    it('404 hors de ses conversations, 400 pour un message vide', async () => {
      const { client, conversationId } = await newRequest();
      const stranger = await newClient();
      const read = await errorOf(stranger.listMessages(conversationId));
      expect(read).toMatchObject({ status: 404, code: 'conversation_not_found' });
      const write = await errorOf(stranger.sendMessage(conversationId, { body: 'Coucou' }));
      expect(write).toMatchObject({ status: 404, code: 'conversation_not_found' });
      const empty = await errorOf(client.sendMessage(conversationId, { body: '' }));
      expect(empty).toMatchObject({ status: 400, code: 'invalid_input' });
    });
  });

  describe('mode sélection : actions sur plusieurs conversations (seulement pour moi)', () => {
    const summaryOf = async (api: ApiClient, side: 'client' | 'provider', id: string) =>
      (await api.listConversations(side)).find((c) => c.conversation.id === id);

    it('marquer non lu puis lu ; l’autre personne ne voit aucun changement', async () => {
      const { client, conversationId, provider } = await newRequest();
      const before = await summaryOf(provider, 'provider', conversationId);

      await client.updateConversations([conversationId], 'unread');
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ unreadCount: 1 });
      expect(await summaryOf(provider, 'provider', conversationId)).toMatchObject({
        unreadCount: before!.unreadCount,
        archived: false,
      });

      // Ouvrir la conversation retire « non lue »…
      await client.markConversationRead(conversationId);
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ unreadCount: 0 });
      // … comme l'action « lu ».
      await client.updateConversations([conversationId], 'unread');
      await client.updateConversations([conversationId], 'read');
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ unreadCount: 0 });
    });

    it('archiver, désarchiver ; elle revient seule quand l’autre personne écrit', async () => {
      const { client, conversationId, provider } = await newRequest();

      await client.updateConversations([conversationId], 'archive');
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ archived: true });
      expect(await summaryOf(provider, 'provider', conversationId)).toMatchObject({
        archived: false,
      });

      await client.updateConversations([conversationId], 'unarchive');
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ archived: false });

      await client.updateConversations([conversationId], 'archive');
      // Mon propre message ne la sort pas des archives…
      await client.sendMessage(conversationId, { body: 'Une précision sur le menu.' });
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ archived: true });
      // … celui de l'autre personne, si.
      await provider.sendMessage(conversationId, { body: 'Bien reçu !' });
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({
        archived: false,
        unreadCount: 1,
      });
    });

    it('supprimer : disparaît pour moi, l’autre la garde ; revient avec la suite seulement', async () => {
      const { client, request, conversationId, provider } = await newRequest();
      await provider.sendMessage(conversationId, { body: 'Avec plaisir !' });

      await client.updateConversations([conversationId], 'delete');
      expect(await summaryOf(client, 'client', conversationId)).toBeUndefined();
      expect(await client.listMessages(conversationId)).toEqual([]);
      // Rien ne change pour le prestataire, ni pour la demande.
      expect(await summaryOf(provider, 'provider', conversationId)).toBeDefined();
      expect((await provider.listMessages(conversationId)).map((m) => m.body)).toEqual([
        request.message,
        'Avec plaisir !',
      ]);
      expect((await client.getQuoteRequest(request.id)).request.status).toBe('pending');

      await provider.sendMessage(conversationId, { body: 'Toujours partante ?' });
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({
        unreadCount: 1,
        archived: false,
        lastMessage: { body: 'Toujours partante ?' },
      });
      expect((await client.listMessages(conversationId)).map((m) => m.body)).toEqual([
        'Toujours partante ?',
      ]);
    });

    it('tout ou rien : refuse une conversation qui n’est pas à moi', async () => {
      const { client, conversationId } = await newRequest();
      const other = await newRequest();

      const refused = await errorOf(
        client.updateConversations([conversationId, other.conversationId], 'archive'),
      );
      expect(refused).toMatchObject({ status: 404, code: 'conversation_not_found' });
      expect(await summaryOf(client, 'client', conversationId)).toMatchObject({ archived: false });
      expect(await summaryOf(other.client, 'client', other.conversationId)).toMatchObject({
        archived: false,
      });
    });

    it('refuse sans session, sans conversation ou avec une action inconnue', async () => {
      const { client, conversationId } = await newRequest();
      const anonymous = await errorOf(h.newClient().updateConversations([conversationId], 'read'));
      expect(anonymous).toMatchObject({ status: 401 });
      const empty = await errorOf(client.updateConversations([], 'read'));
      expect(empty).toMatchObject({ status: 400, code: 'invalid_input' });
      const unknown = await errorOf(
        client.updateConversations([conversationId], 'erase' as ConversationAction),
      );
      expect(unknown).toMatchObject({ status: 400, code: 'invalid_input' });
    });
  });
}
