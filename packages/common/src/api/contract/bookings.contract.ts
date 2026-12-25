import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { computeCancellationRefund, otherProviderChosenMessage } from '../../rules';
import { DEMO_PASSWORD } from '../../schemas';
import type { CreateQuoteInput } from '../../types';
import { addDays } from '../../utils/dates';
import { formatPrice } from '../../utils/formatPrice';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Devis et réservations (S6). Chaque scénario part d'un client NEUF qui envoie une demande à
 * Saveurs de Dakar (prestataire de démo), à une date libre loin dans le futur.
 */
export function bookingsContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const dakar = seed.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
  const dakarId = () => h.id(dakar.id);

  async function signedUpClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('resa');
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

  async function freeDate(): Promise<string> {
    const from = addDays(today(), 120 + Math.floor(Math.random() * 400));
    const taken = new Set(
      await h.newClient().listUnavailableDates(dakarId(), { from, to: addDays(from, 30) }),
    );
    for (let day = from; ; day = addDays(day, 1)) if (!taken.has(day)) return day;
  }

  /** Une demande envoyée par un client neuf ; renvoie les deux côtés connectés. */
  async function newRequest() {
    const client = await signedUpClient();
    const request = await client.createQuoteRequest({
      providerId: dakarId(),
      clientType: 'individual',
      eventType: 'wedding',
      eventDate: await freeDate(),
      eventCity: 'Paris',
      eventPostalCode: '75019',
      guestCount: 80,
      message: 'Bonjour, nous cherchons un traiteur pour notre mariage, merci !',
    });
    return { client, provider: await demoProvider(), request };
  }

  const quoteInput = (quoteRequestId: string, extra: Partial<CreateQuoteInput> = {}) =>
    ({
      quoteRequestId,
      lines: [
        { label: 'Buffet sénégalais', quantity: 2, unitPrice: 150_000 },
        { label: 'Service', quantity: 1, unitPrice: 50_050 },
      ],
      depositRate: 30,
      validUntil: addDays(today(), 15),
      conditions: 'Acompte à la signature.',
      ...extra,
    }) satisfies CreateQuoteInput;

  /** Une demande avec un devis envoyé. */
  async function quoted() {
    const context = await newRequest();
    const quote = await context.provider.createQuote(quoteInput(context.request.id));
    return { ...context, quote };
  }

  /** Une réservation confirmée. */
  async function booked() {
    const context = await quoted();
    const booking = await context.client.acceptQuote(context.quote.id, {
      eventAddress: '12 rue des Lilas, 75019 Paris',
    });
    return { ...context, booking };
  }

  describe('envoyer un devis', () => {
    it('le total est calculé par le serveur ; la demande passe « chiffrée »', async () => {
      const { client, provider, request } = await newRequest();
      const quote = await provider.createQuote(quoteInput(request.id));
      expect(quote).toMatchObject({
        version: 1,
        status: 'sent',
        totalAmount: 350_050,
        depositRate: 30,
        conditions: 'Acompte à la signature.',
      });
      expect(quote.lines.map((l) => l.label)).toEqual(['Buffet sénégalais', 'Service']);

      const details = await client.getQuoteRequest(request.id);
      expect(details.request.status).toBe('quoted');
      expect(details.latestQuote?.id).toBe(quote.id);
      expect(details.quotes.map((q) => q.id)).toEqual([quote.id]);
      const messages = await client.listMessages(details.conversationId);
      expect(messages.at(-1)).toMatchObject({
        kind: 'system',
        body: `Devis n° 1 envoyé : ${formatPrice(350_050)}`,
      });
    });

    it('une nouvelle version remplace la précédente', async () => {
      const { client, provider, request, quote } = await quoted();
      const second = await provider.createQuote(
        quoteInput(request.id, {
          lines: [{ label: 'Formule réduite', quantity: 1, unitPrice: 90_000 }],
        }),
      );
      expect(second).toMatchObject({ version: 2, totalAmount: 90_000 });
      const { quotes, latestQuote } = await client.getQuoteRequest(request.id);
      expect(quotes.map((q) => [q.id, q.status])).toEqual([
        [quote.id, 'superseded'],
        [second.id, 'sent'],
      ]);
      expect(latestQuote?.id).toBe(second.id);
    });

    it('refusé au client, pour une date de validité passée ou une demande close', async () => {
      const { client, provider, request } = await newRequest();
      const byClient = await errorOf(client.createQuote(quoteInput(request.id)));
      expect(byClient).toMatchObject({ status: 404, code: 'quote_request_not_found' });
      const past = await errorOf(
        provider.createQuote(quoteInput(request.id, { validUntil: addDays(today(), -1) })),
      );
      expect(past).toMatchObject({ status: 422, code: 'invalid_valid_until' });

      await client.cancelQuoteRequest(request.id);
      const closed = await errorOf(provider.createQuote(quoteInput(request.id)));
      expect(closed).toMatchObject({ status: 409, code: 'invalid_status' });
    });
  });

  describe('accepter un devis (règle n° 5)', () => {
    it('crée la réservation, bloque la date et lève le masquage', async () => {
      const { client, provider, request, quote, booking } = await booked();
      expect(booking).toMatchObject({
        quoteId: quote.id,
        quoteRequestId: request.id,
        eventDate: request.eventDate,
        eventAddress: '12 rue des Lilas, 75019 Paris',
        totalAmount: 350_050,
        depositAmount: 105_015,
        paymentMode: 'offline',
        cancellationPolicy: dakar.cancellationPolicy,
        status: 'confirmed',
      });

      const details = await client.getQuoteRequest(request.id);
      expect(details.request.status).toBe('accepted');
      expect(details.booking?.id).toBe(booking.id);
      expect(details.quotes[0]!.status).toBe('accepted');
      // La date est prise dans l'agenda du prestataire (une place de moins ce jour-là).
      const agenda = await provider.listMyUnavailabilities({
        from: request.eventDate,
        to: request.eventDate,
      });
      expect(agenda.find((u) => u.bookingId === booking.id)).toMatchObject({ reason: 'booking' });

      // Règle n° 7 : une fois la réservation confirmée, les coordonnées passent.
      const sent = await provider.sendMessage(details.conversationId, {
        body: 'Mon numéro : 06 12 34 56 78',
      });
      expect(sent).toMatchObject({ body: 'Mon numéro : 06 12 34 56 78', hasMaskedContent: false });

      const again = await errorOf(
        client.acceptQuote(quote.id, { eventAddress: 'Ailleurs, Paris' }),
      );
      expect(again).toMatchObject({ status: 409, code: 'request_closed' });
    });

    it('les réservations apparaissent des deux côtés et au tableau de bord', async () => {
      const { client, provider, booking } = await booked();
      const mine = await client.listBookings('client');
      expect(mine).toHaveLength(1);
      expect(mine[0]).toMatchObject({
        booking: { id: booking.id },
        provider: { slug: 'saveurs-de-dakar' },
        client: { firstName: 'Awa' },
      });
      const received = await provider.listBookings('provider');
      expect(received.map((b) => b.booking.id)).toContain(booking.id);
      const dashboard = await provider.getProviderDashboard();
      expect(dashboard.upcomingBookingsCount).toBeGreaterThan(0);
      expect(dashboard.ratingAverage).toBeGreaterThan(0);
      expect(dashboard.upcomingBookings.length).toBeLessThanOrEqual(5);
    });

    it('refusé au prestataire, pour une ancienne version ou une date devenue indisponible', async () => {
      const { client, provider, request, quote } = await quoted();
      const byProvider = await errorOf(
        provider.acceptQuote(quote.id, { eventAddress: 'Paris 19e' }),
      );
      expect(byProvider).toMatchObject({ status: 404, code: 'quote_not_found' });

      const second = await provider.createQuote(quoteInput(request.id));
      const old = await errorOf(client.acceptQuote(quote.id, { eventAddress: 'Paris 19e' }));
      expect(old).toMatchObject({ status: 409, code: 'quote_not_sent' });

      const blocked = await provider.blockDate(request.eventDate);
      try {
        const unavailable = await errorOf(
          client.acceptQuote(second.id, { eventAddress: 'Paris 19e' }),
        );
        expect(unavailable).toMatchObject({ status: 409, code: 'provider_unavailable' });
      } finally {
        await provider.unblockDate(blocked.id);
      }
    });
  });

  describe('refuser un devis', () => {
    it('le devis est refusé, la demande reste ouverte pour une nouvelle version', async () => {
      const { client, provider, request, quote } = await quoted();
      const declined = await client.declineQuote(quote.id);
      expect(declined).toMatchObject({ id: quote.id, status: 'declined' });
      expect((await client.getQuoteRequest(request.id)).request.status).toBe('quoted');
      const twice = await errorOf(client.declineQuote(quote.id));
      expect(twice).toMatchObject({ status: 409, code: 'quote_not_sent' });
      const next = await provider.createQuote(quoteInput(request.id));
      expect(next.version).toBe(2);
    });
  });

  describe('refuser les autres devis, après une réservation', () => {
    it('refusés ensemble, le prestataire est prévenu, la demande reste ouverte', async () => {
      const { client, provider, request, quote } = await quoted();
      await client.declineOtherQuotes([quote.id]);
      const details = await client.getQuoteRequest(request.id);
      expect(details.quotes[0]!.status).toBe('declined');
      expect(details.request.status).toBe('quoted');
      const messages = await provider.listMessages(details.conversationId);
      expect(messages.at(-1)).toMatchObject({
        kind: 'system',
        body: otherProviderChosenMessage(details.client.firstName),
      });
      // Un devis déjà refusé est ignoré : pas de second message.
      await client.declineOtherQuotes([quote.id]);
      expect(await provider.listMessages(details.conversationId)).toHaveLength(messages.length);
    });

    it('seulement par le client, sur ses devis', async () => {
      const { client, provider, request, quote } = await quoted();
      const byProvider = await errorOf(provider.declineOtherQuotes([quote.id]));
      expect(byProvider).toMatchObject({ status: 404, code: 'quote_not_found' });
      const unknown = await errorOf(
        client.declineOtherQuotes([quote.id, '00000000-0000-4000-8000-000000000000']),
      );
      expect(unknown).toMatchObject({ status: 404, code: 'quote_not_found' });
      expect((await client.getQuoteRequest(request.id)).quotes[0]!.status).toBe('sent');
    });
  });

  describe('annuler une réservation (règle n° 9)', () => {
    it('le client annule : la date se libère, le remboursement est annoncé', async () => {
      const { client, provider, request, booking } = await booked();
      const cancelled = await client.cancelBooking(booking.id, { reason: 'Mariage reporté' });
      expect(cancelled).toMatchObject({
        status: 'cancelled',
        cancelledBy: 'client',
        cancelReason: 'Mariage reporté',
      });
      expect(cancelled.cancelledAt).toBeDefined();

      const refund = computeCancellationRefund({
        policy: booking.cancellationPolicy,
        amountPaid: booking.depositAmount,
        eventDate: booking.eventDate,
        cancelledOn: today(),
        cancelledBy: 'client',
      });
      const { conversationId } = await client.getQuoteRequest(request.id);
      const messages = await client.listMessages(conversationId);
      expect(messages.at(-1)!.body).toBe(
        `Réservation annulée par le client. Motif : Mariage reporté. ` +
          `Selon les conditions, ${refund.refundPercent} % de l’acompte est à rembourser (${formatPrice(refund.refundAmount)}).`,
      );
      const agenda = await provider.listMyUnavailabilities({
        from: request.eventDate,
        to: request.eventDate,
      });
      expect(agenda.some((u) => u.bookingId === booking.id)).toBe(false);

      const twice = await errorOf(client.cancelBooking(booking.id, { reason: 'Encore' }));
      expect(twice).toMatchObject({ status: 409, code: 'invalid_status' });
    });

    it('le prestataire peut annuler ; un inconnu ne voit pas la réservation', async () => {
      const { provider, booking } = await booked();
      const stranger = await signedUpClient();
      const hidden = await errorOf(stranger.cancelBooking(booking.id, { reason: 'Pirate' }));
      expect(hidden).toMatchObject({ status: 404, code: 'booking_not_found' });
      const cancelled = await provider.cancelBooking(booking.id, { reason: 'Imprévu' });
      expect(cancelled).toMatchObject({ status: 'cancelled', cancelledBy: 'provider' });
    });
  });

  describe('tableau de bord', () => {
    it('réservé aux prestataires', async () => {
      const client = await signedUpClient();
      const error = await errorOf(client.getProviderDashboard());
      expect(error).toMatchObject({ status: 403, code: 'not_provider' });
    });
  });
}
