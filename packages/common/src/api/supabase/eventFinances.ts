import type { SupabaseClient } from '@supabase/supabase-js';
import {
  addEventExpenseInputSchema,
  addEventPaymentInputSchema,
  eventFinancesSchema,
  saveEventBudgetPostsInputSchema,
  updateEventExpenseInputSchema,
} from '../../schemas';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';

type EventFinancesApi = Pick<
  ApiClient,
  | 'getEventFinances'
  | 'saveEventBudgetPosts'
  | 'addEventExpense'
  | 'updateEventExpense'
  | 'deleteEventExpense'
  | 'addEventPayment'
  | 'deleteEventPayment'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const NOT_FOUND = {
  event: ['Événement introuvable.', 'event_not_found'],
  post: ['Poste introuvable.', 'budget_post_not_found'],
  expense: ['Dépense introuvable.', 'expense_not_found'],
  booking: ['Réservation introuvable.', 'booking_not_found'],
  payment: ['Paiement introuvable.', 'payment_not_found'],
} as const;

/** Un identifiant mal formé n'existe pas : 404, comme le faux serveur (la base répondrait 500). */
function requireId(id: string | undefined, kind: keyof typeof NOT_FOUND) {
  if (id !== undefined && !UUID.test(id)) {
    const [message, code] = NOT_FOUND[kind];
    throw new ApiError(404, message, code);
  }
}

/**
 * Le budget détaillé d'un événement. Tout passe par des fonctions SQL (migration `budget_evenement`) : elles
 * vérifient l'événement et les règles, écrivent en une transaction et renvoient le budget à jour, déjà
 * dans la forme de `eventFinancesSchema`.
 */
export function eventFinancesApi(supabase: SupabaseClient): EventFinancesApi {
  async function call(fn: string, eventId: string, args: Record<string, unknown> = {}) {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) throw unauthenticated();
    requireId(eventId, 'event');
    const { data, error } = await supabase.rpc(fn, { p_event_id: eventId, ...args });
    if (error) throw fromDbError(error);
    return eventFinancesSchema.parse(data);
  }

  const expenseArgs = (input: {
    label: string;
    amount: number;
    groupId?: string;
    postId?: string;
    dueOn?: string;
  }) => {
    requireId(input.groupId, 'post');
    requireId(input.postId, 'post');
    return {
      p_label: input.label,
      p_amount: input.amount,
      p_group_id: input.groupId ?? null,
      p_post_id: input.postId ?? null,
      p_due_on: input.dueOn ?? null,
    };
  };

  return {
    getEventFinances: (eventId) => call('event_finances', eventId),

    async saveEventBudgetPosts(eventId, input) {
      const { posts } = parseInput(saveEventBudgetPostsInputSchema, input);
      for (const post of posts) {
        requireId(post.groupId, 'post');
        if (post.label !== undefined) requireId(post.id, 'post');
      }
      return call('save_event_budget_posts', eventId, {
        p_posts: posts.map((post) => ({
          id: post.label === undefined ? null : (post.id ?? null),
          group_id: post.groupId ?? null,
          label: post.label ?? null,
          planned_amount: post.plannedAmount,
        })),
      });
    },

    async addEventExpense(eventId, input) {
      const { paid, ...expense } = parseInput(addEventExpenseInputSchema, input);
      return call('add_event_expense', eventId, {
        ...expenseArgs(expense),
        p_paid_amount: paid?.amount ?? null,
        p_paid_on: paid?.paidOn ?? null,
      });
    },

    async updateEventExpense(eventId, expenseId, input) {
      const expense = parseInput(updateEventExpenseInputSchema, input);
      requireId(expenseId, 'expense');
      return call('update_event_expense', eventId, {
        p_expense_id: expenseId,
        ...expenseArgs(expense),
      });
    },

    async deleteEventExpense(eventId, expenseId) {
      requireId(expenseId, 'expense');
      return call('delete_event_expense', eventId, { p_expense_id: expenseId });
    },

    async addEventPayment(eventId, input) {
      const payment = parseInput(addEventPaymentInputSchema, input);
      requireId(payment.expenseId, 'expense');
      requireId(payment.bookingId, 'booking');
      return call('add_event_payment', eventId, {
        p_expense_id: payment.expenseId ?? null,
        p_booking_id: payment.bookingId ?? null,
        p_amount: payment.amount,
        p_paid_on: payment.paidOn,
        p_method: payment.method ?? null,
      });
    },

    async deleteEventPayment(eventId, paymentId) {
      requireId(paymentId, 'payment');
      return call('delete_event_payment', eventId, { p_payment_id: paymentId });
    },
  };
}
