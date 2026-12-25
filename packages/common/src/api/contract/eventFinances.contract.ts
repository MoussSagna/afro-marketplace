import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { summarizeEventFinances } from '../../rules';
import { DEMO_PASSWORD } from '../../schemas';
import { addDays } from '../../utils/dates';
import { categoryGroups } from '../../utils/eventPlanning';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Budget détaillé d'un événement (25/12/2026) : postes, dépenses ajoutées à la main, paiements notés.
 * Chaque scénario part d'un client NEUF avec un événement à 15 000 €.
 */
export function eventFinancesContract(h: ContractHarness) {
  const dakarSeedId = buildSeed(new Date()).providers.find(
    (p) => p.slug === 'saveurs-de-dakar',
  )!.id;
  const dakarId = () => h.id(dakarSeedId);

  async function signedUpClient(): Promise<ApiClient> {
    const api = h.newClient();
    const email = freshEmail('budget');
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

  /** Une date libre chez Saveurs de Dakar, loin dans le futur. */
  async function freeDate(): Promise<string> {
    const from = addDays(today(), 120 + Math.floor(Math.random() * 400));
    const range = { from, to: addDays(from, 30) };
    const taken = new Set(await h.newClient().listUnavailableDates(dakarId(), range));
    for (let day = from; ; day = addDays(day, 1)) if (!taken.has(day)) return day;
  }

  async function clientWithEvent() {
    const client = await signedUpClient();
    const event = await client.createEvent({
      type: 'wedding',
      name: 'Mariage test',
      date: await freeDate(),
      city: 'Paris',
      postalCode: '75011',
      guestCount: 100,
      budgetAmount: 1_500_000,
    });
    const categories = await client.listCategories();
    const summary = async () =>
      summarizeEventFinances({
        details: await client.getEvent(event.id),
        finances: await client.getEventFinances(event.id),
        categories,
      });
    return { client, event, groups: categoryGroups(categories), categories, summary };
  }

  /** Saveurs de Dakar envoie un devis de 5 800 €, acompte de 30 %. */
  async function withQuote(client: ApiClient, eventId: string) {
    await client.addEventProvider(eventId, dakarId());
    const { sent } = await client.requestEventQuotes(eventId, { providerIds: [dakarId()] });
    const provider = h.newClient();
    await provider.signInAsDemo(h.id('user-saveurs-de-dakar'));
    return provider.createQuote({
      quoteRequestId: sent[0]!.quoteRequestId,
      lines: [{ label: 'Buffet', quantity: 1, unitPrice: 580_000 }],
      depositRate: 30,
      validUntil: addDays(today(), 15),
    });
  }

  describe('budget détaillé d’un événement', () => {
    it('postes : la liste complète est remplacée, les dépenses d’un poste retiré vont dans « Autre »', async () => {
      const { client, event, groups, categories } = await clientWithEvent();
      expect(await client.getEventFinances(event.id)).toEqual({
        posts: [],
        expenses: [],
        bookings: [],
      });

      const groupId = groups[1]!.id;
      const { posts } = await client.saveEventBudgetPosts(event.id, {
        posts: [
          { groupId, plannedAmount: 600_000 },
          { label: ' Fleurs ', plannedAmount: null },
          { plannedAmount: 0 },
        ],
      });
      expect(posts).toEqual([
        { id: expect.any(String), groupId, plannedAmount: 600_000 },
        { id: expect.any(String), label: 'Fleurs', plannedAmount: null },
        { id: expect.any(String), plannedAmount: 0 },
      ]);

      const flowers = posts[1]!.id;
      await client.addEventExpense(event.id, { label: 'Bouquets', amount: 5_000, postId: flowers });
      // Renommé, déplacé en premier : même poste, sa dépense y reste.
      const renamed = await client.saveEventBudgetPosts(event.id, {
        posts: [
          { id: flowers, label: 'Fleurs et plantes', plannedAmount: 40_000 },
          { groupId, plannedAmount: 500_000 },
        ],
      });
      expect(renamed.posts).toMatchObject([
        { id: flowers, label: 'Fleurs et plantes', plannedAmount: 40_000 },
        { groupId, plannedAmount: 500_000 },
      ]);
      expect(renamed.expenses[0]!.postId).toBe(flowers);

      const removed = await client.saveEventBudgetPosts(event.id, { posts: [] });
      expect(removed.posts).toEqual([]);
      expect(removed.expenses).toEqual([
        { id: expect.any(String), label: 'Bouquets', amount: 5_000, payments: [] },
      ]);

      const save = (post: { id?: string; groupId?: string; label?: string }) =>
        errorOf(client.saveEventBudgetPosts(event.id, { posts: [{ plannedAmount: 1, ...post }] }));
      const unknown = { status: 404, code: 'budget_post_not_found' };
      expect(await save({ id: flowers, label: 'Fleurs' })).toMatchObject(unknown);
      expect(await save({ groupId: h.unknownUserId() })).toMatchObject(unknown);
      // Une sous-catégorie n'est pas une famille.
      const child = categories.find((c) => c.parentId)!;
      expect(await save({ groupId: child.id })).toMatchObject(unknown);
      expect(await save({ label: ' ' })).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('dépenses : ajouter (avec un acompte), modifier, supprimer', async () => {
      const { client, event, groups } = await clientWithEvent();
      const groupId = groups[0]!.id;
      const dueOn = addDays(today(), 60);
      const added = await client.addEventExpense(event.id, {
        label: ' Location de la salle ',
        amount: 300_000,
        groupId,
        dueOn,
        paid: { amount: 100_000, paidOn: today() },
      });
      expect(added.expenses).toEqual([
        {
          id: expect.any(String),
          label: 'Location de la salle',
          amount: 300_000,
          groupId,
          dueOn,
          payments: [{ id: expect.any(String), amount: 100_000, paidOn: today() }],
        },
      ]);
      const second = await client.addEventExpense(event.id, {
        label: 'Faire-part',
        amount: 20_000,
      });
      expect(second.expenses.map((e) => e.label)).toEqual(['Location de la salle', 'Faire-part']);

      // Une dépense ajoutée à la main est engagée, dans le détail comme dans la liste.
      const listed = (await client.listEvents()).find((e) => e.event.id === event.id)!;
      expect(listed.budget).toEqual({ total: 1_500_000, committed: 320_000 });
      expect((await client.getEvent(event.id)).budget).toEqual(listed.budget);
      expect(listed.manualExpenses).toBe(320_000);

      const { id } = added.expenses[0]!;
      const tooLow = await errorOf(
        client.updateEventExpense(event.id, id, { label: 'Salle', amount: 99_999 }),
      );
      expect(tooLow).toMatchObject({ status: 422, code: 'amount_below_paid' });
      // Modifier remplace tout, sauf les paiements.
      const updated = await client.updateEventExpense(event.id, id, {
        label: 'Salle',
        amount: 100_000,
      });
      expect(updated.expenses[0]).toEqual({
        id,
        label: 'Salle',
        amount: 100_000,
        payments: added.expenses[0]!.payments,
      });

      const deleted = await client.deleteEventExpense(event.id, id);
      expect(deleted.expenses.map((e) => e.label)).toEqual(['Faire-part']);
      const gone = { status: 404, code: 'expense_not_found' };
      expect(await errorOf(client.deleteEventExpense(event.id, id))).toMatchObject(gone);
      expect(
        await errorOf(client.updateEventExpense(event.id, id, { label: 'Salle', amount: 1 })),
      ).toMatchObject(gone);
    });

    it('dépense refusée : rien n’est enregistré', async () => {
      const { client, event } = await clientWithEvent();
      const add = (extra: object) =>
        errorOf(client.addEventExpense(event.id, { label: 'Salle', amount: 1_000, ...extra }));
      expect(await add({ amount: 0 })).toMatchObject({ status: 400, code: 'invalid_input' });
      expect(await add({ paid: { amount: 1_001, paidOn: today() } })).toMatchObject({
        status: 400,
        code: 'invalid_input',
      });
      expect(await add({ paid: { amount: 1, paidOn: addDays(today(), 5) } })).toMatchObject({
        status: 422,
        code: 'payment_in_future',
      });
      expect(await add({ postId: h.unknownUserId() })).toMatchObject({
        status: 404,
        code: 'budget_post_not_found',
      });
      expect((await client.getEventFinances(event.id)).expenses).toEqual([]);
    });

    it('devis reçu, accepté, payé puis annulé (scénarios de référence)', async () => {
      const { client, event, summary } = await clientWithEvent();
      const quote = await withQuote(client, event.id);
      expect(await summary()).toMatchObject({
        committed: 0,
        quoted: 580_000,
        remaining: 1_500_000,
      });

      const booking = await client.acceptQuote(quote.id, {
        eventAddress: '5 rue Oberkampf, Paris',
      });
      expect((await client.getEventFinances(event.id)).bookings).toEqual([
        {
          id: booking.id,
          quoteRequestId: booking.quoteRequestId,
          providerId: dakarId(),
          providerName: 'Saveurs de Dakar',
          providerCategoryIds: expect.any(Array),
          status: 'confirmed',
          eventDate: event.date,
          totalAmount: 580_000,
          depositAmount: 174_000,
          payments: [],
        },
      ]);
      expect(await summary()).toMatchObject({
        committed: 580_000,
        quoted: 0,
        remaining: 920_000,
        toPay: 580_000,
        percent: 39,
      });

      const pay = (amount: number, paidOn = today()) =>
        client.addEventPayment(event.id, {
          bookingId: booking.id,
          amount,
          paidOn,
          method: 'transfer',
        });
      const paid = await pay(174_000);
      const [deposit] = paid.bookings[0]!.payments;
      expect(deposit).toEqual({
        id: expect.any(String),
        amount: 174_000,
        paidOn: today(),
        method: 'transfer',
      });
      expect(await summary()).toMatchObject({ paid: 174_000, toPay: 406_000 });
      expect(await errorOf(pay(406_001))).toMatchObject({ status: 422, code: 'payment_too_high' });
      expect(await errorOf(pay(1, addDays(today(), 3)))).toMatchObject({
        status: 422,
        code: 'payment_in_future',
      });
      // Du plus ancien au plus récent.
      const both = await pay(6_000, addDays(today(), -3));
      expect(both.bookings[0]!.payments.map((p) => p.amount)).toEqual([6_000, 174_000]);

      // Annulée : plus rien d'engagé (ni ici, ni dans la liste), mais l'argent versé reste noté.
      await client.cancelBooking(booking.id, { reason: 'Mariage reporté' });
      expect(await summary()).toMatchObject({
        committed: 0,
        quoted: 0,
        paid: 180_000,
        toPay: 0,
        cancelled: [{ id: booking.id, paid: 180_000 }],
      });
      expect((await client.listEvents())[0]!.budget.committed).toBe(0);
      expect(await errorOf(pay(1))).toMatchObject({ status: 404, code: 'booking_not_found' });
      // Remboursé : le client retire le paiement.
      await client.deleteEventPayment(event.id, deposit!.id);
      expect(await summary()).toMatchObject({ paid: 6_000 });
      expect(await errorOf(client.deleteEventPayment(event.id, deposit!.id))).toMatchObject({
        status: 404,
        code: 'payment_not_found',
      });
    });

    it('le budget d’un autre client « n’existe pas » ; sans session : 401', async () => {
      const { client, event } = await clientWithEvent();
      const { expenses } = await client.addEventExpense(event.id, {
        label: 'Salle',
        amount: 1_000,
      });
      const other = await clientWithEvent();
      const notFound = { status: 404, code: 'event_not_found' };
      expect(await errorOf(other.client.getEventFinances(event.id))).toMatchObject(notFound);
      expect(
        await errorOf(other.client.saveEventBudgetPosts(event.id, { posts: [] })),
      ).toMatchObject(notFound);
      expect(
        await errorOf(other.client.deleteEventExpense(event.id, expenses[0]!.id)),
      ).toMatchObject(notFound);
      // Depuis son propre événement, il n'atteint pas non plus la dépense d'un autre.
      const payment = { expenseId: expenses[0]!.id, amount: 100, paidOn: today() };
      expect(await errorOf(other.client.addEventPayment(other.event.id, payment))).toMatchObject({
        status: 404,
        code: 'expense_not_found',
      });
      expect(await errorOf(client.getEventFinances('inconnu'))).toMatchObject(notFound);
      expect(await errorOf(h.newClient().getEventFinances(event.id))).toMatchObject({
        status: 401,
      });
    });

    it('un prestataire ne peut rien y écrire', async () => {
      const { event } = await clientWithEvent();
      const provider = h.newClient();
      await provider.signInAsDemo(h.id('user-saveurs-de-dakar'));
      expect(await errorOf(provider.getEventFinances(event.id))).toMatchObject({ status: 404 });
      expect(
        await errorOf(provider.addEventExpense(event.id, { label: 'Pirate', amount: 1 })),
      ).toMatchObject({ status: 403, code: 'client_account_only' });
    });
  });
}
