import { delay, http, HttpResponse } from 'msw';
import type { z } from 'zod';
import { canAccessClientArea } from '../../rules/accountType';
import { canRecordPayment } from '../../rules/eventFinances';
import {
  EVENT_EXPENSES_MAX,
  EVENT_PAYMENTS_MAX,
  addEventExpenseInputSchema,
  addEventPaymentInputSchema,
  saveEventBudgetPostsInputSchema,
  updateEventExpenseInputSchema,
} from '../../schemas';
import type { EventFinances, EventPayment, PlannedEvent } from '../../types';
import { categoryGroups } from '../../utils/eventPlanning';
import type { MockDb } from '../db';
import { accountTypeError, apiError, currentUser, invalidInput } from './http';

/** Mêmes codes et messages que la base (migration du budget détaillé). */
const ERRORS = {
  event: [404, 'event_not_found', 'Événement introuvable.'],
  post: [404, 'budget_post_not_found', 'Poste introuvable.'],
  expense: [404, 'expense_not_found', 'Dépense introuvable.'],
  booking: [404, 'booking_not_found', 'Réservation introuvable.'],
  payment: [404, 'payment_not_found', 'Paiement introuvable.'],
  belowPaid: [
    422,
    'amount_below_paid',
    'Tu as déjà noté des paiements plus élevés que ce montant.',
  ],
  tooManyExpenses: [
    422,
    'too_many_expenses',
    `${EVENT_EXPENSES_MAX} dépenses maximum par événement.`,
  ],
  tooManyPayments: [
    422,
    'too_many_payments',
    `${EVENT_PAYMENTS_MAX} paiements maximum par événement.`,
  ],
} as const;

/**
 * Le budget détaillé d'un événement (25/12/2026) : postes, dépenses ajoutées à la main, paiements notés.
 * Réservé à l'organisateur ; pour un autre compte, l'événement « n'existe pas » (404). Chaque action
 * renvoie le budget à jour.
 */
export function eventFinancesHandlers(db: MockDb) {
  const fail = ([status, code, message]: readonly [number, string, string]) =>
    apiError(status, code, message);
  const today = () => db.now().toISOString().slice(0, 10);

  async function parseBody<S extends z.ZodType>(request: Request, schema: S) {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    return parsed.success
      ? { data: parsed.data as z.output<S> }
      : { error: invalidInput(parsed.error) };
  }

  /** Connexion, compte client, événement à soi : sinon la réponse d'erreur. */
  function access(request: Request, eventId: unknown, write: boolean) {
    const user = currentUser(db, request);
    if (!user) return { error: apiError(401, 'unauthenticated', 'Connecte-toi pour continuer.') };
    if (write && !canAccessClientArea(user)) return { error: accountTypeError('clientOnly') };
    const event = db.data.events.find(
      (e) => e.id === eventId && e.clientId === user.id && !e.deletedAt,
    );
    return event ? { event } : { error: fail(ERRORS.event) };
  }

  const expensesOf = (eventId: string) =>
    db.data.eventExpenses.filter((e) => e.eventId === eventId);

  /** Les paiements d'une dépense ou d'une réservation, du plus ancien au plus récent. */
  function paymentsOf(target: { expenseId: string } | { bookingId: string }): EventPayment[] {
    return db.data.eventPayments
      .filter((p) =>
        'expenseId' in target ? p.expenseId === target.expenseId : p.bookingId === target.bookingId,
      )
      .sort((a, b) => a.paidOn.localeCompare(b.paidOn) || a.createdAt.localeCompare(b.createdAt))
      .map(({ id, amount, paidOn, method }) => ({ id, amount, paidOn, ...(method && { method }) }));
  }
  const paidOf = (payments: EventPayment[]) => payments.reduce((sum, p) => sum + p.amount, 0);

  /** Les réservations des prestataires de l'événement (par leur demande de devis). */
  function bookingsOf(eventId: string) {
    const requestIds = db.data.eventProviders
      .filter((l) => l.eventId === eventId)
      .map((l) => l.quoteRequestId);
    return db.data.bookings
      .filter((b) => requestIds.includes(b.quoteRequestId))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  function toFinances(event: PlannedEvent): EventFinances {
    return {
      posts: db.data.eventBudgetPosts
        .filter((p) => p.eventId === event.id)
        .map(({ eventId: _eventId, ...post }) => post),
      expenses: expensesOf(event.id).map(({ eventId: _eventId, ...expense }) => ({
        ...expense,
        payments: paymentsOf({ expenseId: expense.id }),
      })),
      bookings: bookingsOf(event.id).map((b) => {
        const provider = db.data.providers.find((p) => p.id === b.providerId)!;
        return {
          id: b.id,
          quoteRequestId: b.quoteRequestId,
          providerId: b.providerId,
          providerName: provider.displayName,
          providerCategoryIds: provider.categoryIds,
          status: b.status,
          eventDate: b.eventDate,
          totalAmount: b.totalAmount,
          depositAmount: b.depositAmount,
          payments: paymentsOf({ bookingId: b.id }),
        };
      }),
    };
  }
  const reply = (event: PlannedEvent, status = 200) =>
    HttpResponse.json(toFinances(event), { status });

  const isGroup = (groupId: string) =>
    categoryGroups(db.data.categories).some((g) => g.id === groupId);

  /** Le poste choisi existe : une famille du catalogue, ou un poste créé dans CET événement. */
  function unknownPost(eventId: string, input: { groupId?: string; postId?: string }) {
    if (input.groupId && !isGroup(input.groupId)) return true;
    return Boolean(
      input.postId &&
      !db.data.eventBudgetPosts.some(
        (p) => p.id === input.postId && p.eventId === eventId && p.label !== undefined,
      ),
    );
  }

  return [
    http.get('*/api/events/:eventId/finances', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, false);
      return error ?? reply(event);
    }),

    http.put('*/api/events/:eventId/finances/posts', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, saveEventBudgetPostsInputSchema);
      if (body.error) return body.error;
      const custom = new Set(
        db.data.eventBudgetPosts
          .filter((p) => p.eventId === event.id && p.label !== undefined)
          .map((p) => p.id),
      );
      const kept = new Set<string>();
      for (const post of body.data.posts) {
        if (post.groupId && !isGroup(post.groupId)) return fail(ERRORS.post);
        if (post.label === undefined || !post.id) continue;
        if (!custom.has(post.id) || kept.has(post.id)) return fail(ERRORS.post);
        kept.add(post.id);
      }
      db.update((data) => {
        data.eventBudgetPosts = [
          ...data.eventBudgetPosts.filter((p) => p.eventId !== event.id),
          ...body.data.posts.map(({ id, groupId, label, plannedAmount }) => ({
            id: label !== undefined && id ? id : db.newId('post'),
            eventId: event.id,
            ...(groupId && { groupId }),
            ...(label !== undefined && { label }),
            plannedAmount,
          })),
        ];
        // Un poste retiré : ses dépenses passent dans « Autre ».
        for (const expense of data.eventExpenses) {
          if (expense.eventId === event.id && expense.postId && !kept.has(expense.postId)) {
            delete expense.postId;
          }
        }
      });
      return reply(event);
    }),

    http.post('*/api/events/:eventId/finances/expenses', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, addEventExpenseInputSchema);
      if (body.error) return body.error;
      const { paid, ...input } = body.data;
      if (unknownPost(event.id, input)) return fail(ERRORS.post);
      if (expensesOf(event.id).length >= EVENT_EXPENSES_MAX) return fail(ERRORS.tooManyExpenses);
      if (paid) {
        const verdict = canRecordPayment(paid, input.amount, today());
        if (!verdict.allowed) return apiError(422, verdict.reason, verdict.message);
      }
      db.update((data) => {
        const expenseId = db.newId('exp');
        data.eventExpenses.push({ id: expenseId, eventId: event.id, ...input });
        if (paid) {
          data.eventPayments.push({
            id: db.newId('pay'),
            eventId: event.id,
            expenseId,
            ...paid,
            createdAt: db.now().toISOString(),
          });
        }
      });
      return reply(event, 201);
    }),

    http.put('*/api/events/:eventId/finances/expenses/:expenseId', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, updateEventExpenseInputSchema);
      if (body.error) return body.error;
      const index = db.data.eventExpenses.findIndex(
        (e) => e.id === params.expenseId && e.eventId === event.id,
      );
      if (index === -1) return fail(ERRORS.expense);
      if (unknownPost(event.id, body.data)) return fail(ERRORS.post);
      const { id } = db.data.eventExpenses[index]!;
      if (paidOf(paymentsOf({ expenseId: id })) > body.data.amount) return fail(ERRORS.belowPaid);
      db.update((data) => {
        data.eventExpenses[index] = { id, eventId: event.id, ...body.data };
      });
      return reply(event);
    }),

    http.delete(
      '*/api/events/:eventId/finances/expenses/:expenseId',
      async ({ params, request }) => {
        await delay();
        const { event, error } = access(request, params.eventId, true);
        if (error) return error;
        if (!expensesOf(event.id).some((e) => e.id === params.expenseId))
          return fail(ERRORS.expense);
        db.update((data) => {
          data.eventExpenses = data.eventExpenses.filter((e) => e.id !== params.expenseId);
          data.eventPayments = data.eventPayments.filter((p) => p.expenseId !== params.expenseId);
        });
        return reply(event);
      },
    ),

    http.post('*/api/events/:eventId/finances/payments', async ({ params, request }) => {
      await delay();
      const { event, error } = access(request, params.eventId, true);
      if (error) return error;
      const body = await parseBody(request, addEventPaymentInputSchema);
      if (body.error) return body.error;
      const { expenseId, bookingId, ...payment } = body.data;
      let remaining: number;
      if (expenseId) {
        const expense = expensesOf(event.id).find((e) => e.id === expenseId);
        if (!expense) return fail(ERRORS.expense);
        remaining = expense.amount - paidOf(paymentsOf({ expenseId }));
      } else {
        const booking = bookingsOf(event.id).find(
          (b) => b.id === bookingId && b.status !== 'cancelled',
        );
        if (!booking) return fail(ERRORS.booking);
        remaining = booking.totalAmount - paidOf(paymentsOf({ bookingId: booking.id }));
      }
      const verdict = canRecordPayment(payment, remaining, today());
      if (!verdict.allowed) return apiError(422, verdict.reason, verdict.message);
      const count = db.data.eventPayments.filter((p) => p.eventId === event.id).length;
      if (count >= EVENT_PAYMENTS_MAX) return fail(ERRORS.tooManyPayments);
      db.update((data) => {
        data.eventPayments.push({
          id: db.newId('pay'),
          eventId: event.id,
          ...(expenseId ? { expenseId } : { bookingId }),
          ...payment,
          createdAt: db.now().toISOString(),
        });
      });
      return reply(event, 201);
    }),

    http.delete(
      '*/api/events/:eventId/finances/payments/:paymentId',
      async ({ params, request }) => {
        await delay();
        const { event, error } = access(request, params.eventId, true);
        if (error) return error;
        const found = db.data.eventPayments.some(
          (p) => p.id === params.paymentId && p.eventId === event.id,
        );
        if (!found) return fail(ERRORS.payment);
        db.update((data) => {
          data.eventPayments = data.eventPayments.filter((p) => p.id !== params.paymentId);
        });
        return reply(event);
      },
    ),
  ];
}
