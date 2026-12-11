import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { DEMO_PASSWORD } from '../../schemas';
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
 * Avis et signalements (S7). Chaque scénario part d'un client NEUF qui réserve Saveurs de Dakar ;
 * le harnais fait ensuite « passer » la date pour que la réservation soit terminée.
 * Les avis créés sont supprimés à la fin, pour que la note de démo ne bouge pas.
 */
export function reviewsContract(h: ContractHarness) {
  const seed = buildSeed(new Date());
  const dakar = seed.providers.find((p) => p.slug === 'saveurs-de-dakar')!;
  const dakarId = () => h.id(dakar.id);

  async function signedUpClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('avis');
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

  /** Une réservation confirmée (date future) entre un client neuf et Saveurs de Dakar. */
  async function booked() {
    const client = await signedUpClient();
    const provider = await demoProvider();
    const request = await client.createQuoteRequest({
      providerId: dakarId(),
      clientType: 'individual',
      eventType: 'birthday',
      eventDate: await freeDate(),
      eventCity: 'Paris',
      eventPostalCode: '75019',
      guestCount: 40,
      message: 'Bonjour, un buffet pour un anniversaire, merci beaucoup !',
    });
    const quote = await provider.createQuote({
      quoteRequestId: request.id,
      lines: [{ label: 'Buffet', quantity: 1, unitPrice: 120_000 }],
      depositRate: 30,
      validUntil: addDays(today(), 15),
    });
    const booking = await client.acceptQuote(quote.id, { eventAddress: '3 rue Myrha, Paris' });
    return { client, provider, booking };
  }

  /** Une réservation terminée : l'événement a eu lieu hier. */
  async function completed() {
    const context = await booked();
    await h.backdateBooking(context.booking.id);
    return context;
  }

  /** Lance le scénario puis supprime l'avis éventuellement créé. */
  async function withCleanup(run: (track: (reviewId: string) => void) => Promise<void>) {
    const created: string[] = [];
    try {
      await run((id) => created.push(id));
    } finally {
      for (const id of created) await h.deleteReview(id);
    }
  }

  describe('laisser un avis (règles n° 6 et 8)', () => {
    it('publié, visible sur la fiche, et la note du prestataire est recalculée', () =>
      withCleanup(async (track) => {
        const { client, booking } = await completed();
        const before = await h.newClient().getProviderBySlug('saveurs-de-dakar');

        const review = await client.createReview({
          bookingId: booking.id,
          rating: 4,
          subRatings: { quality: 5, punctuality: 4, value: 4 },
          comment: 'Très bon buffet, un peu de retard.',
        });
        track(review.id);
        expect(review).toMatchObject({
          bookingId: booking.id,
          providerId: dakarId(),
          rating: 4,
          subRatings: { quality: 5, punctuality: 4, value: 4 },
          comment: 'Très bon buffet, un peu de retard.',
          status: 'published',
        });

        const after = await h.newClient().getProviderBySlug('saveurs-de-dakar');
        expect(after.profile.ratingCount).toBe(before.profile.ratingCount + 1);
        const reviews = await h.newClient().listProviderReviews(dakarId());
        expect(reviews.find((r) => r.id === review.id)).toMatchObject({
          rating: 4,
          author: { firstName: 'Awa' },
        });

        // La réservation est terminée et porte son avis.
        const [mine] = await client.listBookings('client');
        expect(mine).toMatchObject({
          booking: { id: booking.id, status: 'completed' },
          review: { id: review.id },
        });

        const twice = await errorOf(client.createReview({ bookingId: booking.id, rating: 5 }));
        expect(twice).toMatchObject({ status: 409, code: 'already_reviewed' });
      }));

    it('refusé avant l’événement, au prestataire, à un inconnu et sans session', async () => {
      const { client, provider, booking } = await booked();
      const early = await errorOf(client.createReview({ bookingId: booking.id, rating: 5 }));
      expect(early).toMatchObject({ status: 409, code: 'booking_not_completed' });

      await h.backdateBooking(booking.id);
      const byProvider = await errorOf(provider.createReview({ bookingId: booking.id, rating: 5 }));
      expect(byProvider).toMatchObject({ status: 403, code: 'not_your_booking' });
      const stranger = await signedUpClient();
      const byStranger = await errorOf(stranger.createReview({ bookingId: booking.id, rating: 5 }));
      expect(byStranger).toMatchObject({ status: 403, code: 'not_your_booking' });
      const unknown = await errorOf(
        client.createReview({ bookingId: h.unknownUserId(), rating: 5 }),
      );
      expect(unknown).toMatchObject({ status: 404, code: 'booking_not_found' });
      const anonymous = await errorOf(
        h.newClient().createReview({ bookingId: booking.id, rating: 5 }),
      );
      expect(anonymous).toMatchObject({ status: 401, code: 'unauthenticated' });
    });
  });

  describe('répondre à un avis', () => {
    it('une seule réponse publique, du prestataire concerné', () =>
      withCleanup(async (track) => {
        const { client, provider, booking } = await completed();
        const review = await client.createReview({ bookingId: booking.id, rating: 5 });
        track(review.id);

        const byClient = await errorOf(client.replyToReview(review.id, { reply: 'Merci à moi !' }));
        expect(byClient).toMatchObject({ status: 404, code: 'review_not_found' });

        const replied = await provider.replyToReview(review.id, {
          reply: 'Merci Awa, au plaisir !',
        });
        expect(replied).toMatchObject({ id: review.id, providerReply: 'Merci Awa, au plaisir !' });
        expect(replied.providerRepliedAt).toBeDefined();

        const again = await errorOf(provider.replyToReview(review.id, { reply: 'Encore merci' }));
        expect(again).toMatchObject({ status: 409, code: 'already_replied' });

        const received = await provider.listMyReviews();
        expect(received[0]).toMatchObject({
          id: review.id,
          providerReply: 'Merci Awa, au plaisir !',
          author: { firstName: 'Awa' },
        });
        expect(received.every((r) => r.providerId === dakarId())).toBe(true);
      }));

    it('la liste des avis reçus est réservée aux prestataires', async () => {
      const client = await signedUpClient();
      const error = await errorOf(client.listMyReviews());
      expect(error).toMatchObject({ status: 403, code: 'not_provider' });
    });
  });

  describe('signaler un contenu', () => {
    it('le signalement est enregistré au nom de son auteur, « ouvert »', async () => {
      const client = await signedUpClient();
      const me = await client.getMe();
      const [review] = await h.newClient().listProviderReviews(dakarId());
      const report = await client.createReport({
        targetType: 'review',
        targetId: review!.id,
        reason: 'fake_review',
        details: 'Cet avis semble écrit par le prestataire.',
      });
      expect(report).toMatchObject({
        reporterId: me.id,
        targetType: 'review',
        targetId: review!.id,
        reason: 'fake_review',
        details: 'Cet avis semble écrit par le prestataire.',
        status: 'open',
      });

      const anonymous = await errorOf(
        h.newClient().createReport({ targetType: 'provider', targetId: dakarId(), reason: 'spam' }),
      );
      expect(anonymous).toMatchObject({ status: 401, code: 'unauthenticated' });
    });
  });
}
