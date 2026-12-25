import { z } from 'zod';
import {
  canRecordPayment,
  type BudgetLine,
  type BudgetPost,
  type EventFinancesSummary,
} from '../rules/eventFinances';
import {
  addEventExpenseInputSchema,
  addEventPaymentInputSchema,
  EVENT_BUDGET_POSTS_MAX,
  eventFinancesMessages,
  saveEventBudgetPostsInputSchema,
} from '../schemas/eventFinances';
import type {
  AddEventExpenseInput,
  AddEventPaymentInput,
  Category,
  EventBudgetPost,
  EventExpense,
  EventPaymentMethod,
  SaveEventBudgetPostsInput,
} from '../types';
import { categoryGroups } from './eventPlanning';
import { centsToEuros, eurosToCents } from './money';

/*
 * Les formulaires de l'onglet « Budget », tels que le client les remplit (montants en texte, en euros),
 * et leur traduction pour l'API. Partagés par le site et, plus tard, l'app.
 */

/** Le nom du poste qui reçoit tout ce qui n'est pas rangé ailleurs. */
export const OTHER_POST_LABEL = 'Autre';

/** Le nom affiché d'un poste : la famille du catalogue, le nom donné par le client, ou « Autre ». */
export function budgetPostName(
  post: Pick<BudgetPost, 'groupId' | 'label'>,
  categories: readonly Category[],
): string {
  return categories.find((c) => c.id === post.groupId)?.name ?? post.label ?? OTHER_POST_LABEL;
}

// ---------------------------------------------------------------- Une dépense

/** Déjà payé : rien, une partie, ou tout. */
export type ExpensePaid = 'none' | 'part' | 'full';

export interface ExpenseFormValues {
  label: string;
  amount: string;
  /** `group:<id>`, `post:<id>`, ou '' pour « Autre » (`expensePostOptions`). */
  post: string;
  paid: ExpensePaid;
  /** L'acompte versé, seulement avec `paid: 'part'`. */
  paidAmount: string;
  /** Quand le reste est à payer (facultatif) ; '' si non noté. */
  dueOn: string;
}

/** Les postes proposés pour une dépense : toutes les familles, les postes du client, puis « Autre ». */
export function expensePostOptions(
  categories: Category[],
  posts: readonly EventBudgetPost[],
): { value: string; label: string }[] {
  return [
    ...categoryGroups(categories).map((g) => ({ value: `group:${g.id}`, label: g.name })),
    ...posts.flatMap((p) =>
      p.label === undefined ? [] : [{ value: `post:${p.id}`, label: p.label }],
    ),
    { value: '', label: OTHER_POST_LABEL },
  ];
}

export function initialExpenseForm(expense?: EventExpense): ExpenseFormValues {
  const post = expense?.postId
    ? `post:${expense.postId}`
    : expense?.groupId
      ? `group:${expense.groupId}`
      : '';
  return {
    label: expense?.label ?? '',
    amount: expense ? centsToEuros(expense.amount) : '',
    post,
    paid: 'none',
    paidAmount: '',
    dueOn: expense?.dueOn ?? '',
  };
}

/** Vérifie le formulaire et le traduit pour l'API. `today` : la date du paiement déjà fait. */
export function expenseFormSchema(today: string) {
  return z
    .object({
      label: z.string(),
      amount: z.string(),
      post: z.string(),
      paid: z.enum(['none', 'part', 'full']),
      paidAmount: z.string(),
      dueOn: z.string(),
    })
    .transform((form, context): AddEventExpenseInput => {
      // Un montant illisible devient NaN : le schéma de l'API le refuse avec son message.
      const amount = eurosToCents(form.amount) ?? Number.NaN;
      const paidAmount =
        form.paid === 'full' ? amount : (eurosToCents(form.paidAmount) ?? Number.NaN);
      const [kind, id] = form.post.split(':');
      const input = {
        label: form.label,
        amount,
        ...(kind === 'group' && { groupId: id }),
        ...(kind === 'post' && { postId: id }),
        ...(form.dueOn && form.paid !== 'full' && { dueOn: form.dueOn }),
        ...(form.paid !== 'none' && { paid: { amount: paidAmount, paidOn: today } }),
      };
      const parsed = addEventExpenseInputSchema.safeParse(input);
      if (parsed.success) return parsed.data;
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] === 'paid' ? 'paidAmount' : issue.path[0];
        // « Tout » : l'erreur est déjà sous le montant.
        if (field === 'paidAmount' && form.paid === 'full') continue;
        context.addIssue({ code: 'custom', message: issue.message, path: field ? [field] : [] });
      }
      return z.NEVER;
    });
}

// ---------------------------------------------------------------- Un paiement

export interface PaymentFormValues {
  amount: string;
  paidOn: string;
  /** '' : non précisé. */
  method: EventPaymentMethod | '';
}

/** Pré-rempli avec la prochaine somme à payer (l'acompte, puis le solde), payée aujourd'hui. */
export function initialPaymentForm(
  line: Pick<BudgetLine, 'due' | 'remaining'>,
  today: string,
): PaymentFormValues {
  return {
    amount: centsToEuros(line.due[0]?.amount ?? line.remaining),
    paidOn: today,
    method: '',
  };
}

/** Vérifie le paiement d'une dépense ou d'une réservation et le traduit pour l'API. */
export function paymentFormSchema(
  line: Pick<BudgetLine, 'source' | 'id' | 'remaining'>,
  today: string,
) {
  return z
    .object({
      amount: z.string(),
      paidOn: z.string(),
      method: z.enum(['transfer', 'card', 'cash', 'other', '']),
    })
    .transform((form, context): AddEventPaymentInput => {
      const parsed = addEventPaymentInputSchema.safeParse({
        ...(line.source === 'manual' ? { expenseId: line.id } : { bookingId: line.id }),
        amount: eurosToCents(form.amount) ?? Number.NaN,
        paidOn: form.paidOn,
        ...(form.method && { method: form.method }),
      });
      if (!parsed.success) {
        for (const { message, path } of parsed.error.issues) {
          context.addIssue({ code: 'custom', message, path });
        }
        return z.NEVER;
      }
      const verdict = canRecordPayment(parsed.data, line.remaining, today);
      if (verdict.allowed) return parsed.data;
      context.addIssue({
        code: 'custom',
        message: verdict.message,
        path: [verdict.reason === 'payment_too_high' ? 'amount' : 'paidOn'],
      });
      return z.NEVER;
    });
}

// ---------------------------------------------------------------- Répartir mon budget

export interface BudgetSplitRow {
  /** Le poste créé par le client, déjà enregistré. */
  postId?: string;
  groupId?: string;
  kind: BudgetPost['kind'];
  /** Le nom : modifiable pour un poste du client, sinon celui affiché. */
  name: string;
  /** Le montant prévu, en euros ; '' = « je ne sais pas encore ». */
  planned: string;
  /** Une famille souhaitée, ou un poste qui sert déjà, ne se retire pas. */
  removable: boolean;
}

export interface BudgetSplitFormValues {
  rows: BudgetSplitRow[];
}

/** Les postes affichés, prêts à être modifiés. */
export function initialBudgetSplit(
  summary: Pick<EventFinancesSummary, 'posts'>,
  desiredGroups: readonly string[],
  categories: readonly Category[],
): BudgetSplitFormValues {
  return {
    rows: summary.posts.map((post) => ({
      postId: post.postId,
      groupId: post.groupId,
      kind: post.kind,
      name: budgetPostName(post, categories),
      planned: post.planned === null ? '' : centsToEuros(post.planned),
      removable:
        post.kind === 'custom' ||
        (post.lines.length + post.quotes.length === 0 &&
          !(post.groupId && desiredGroups.includes(post.groupId))),
    })),
  };
}

export const emptyBudgetSplitRow: BudgetSplitRow = {
  kind: 'custom',
  name: '',
  planned: '',
  removable: true,
};

/** Ce qui reste à répartir pendant la saisie (un montant illisible compte pour zéro). */
export function unallocatedOf(total: number | null, rows: readonly { planned: string }[]) {
  const planned = rows.reduce((sum, row) => sum + (eurosToCents(row.planned) ?? 0), 0);
  return { planned, unallocated: total === null ? null : total - planned };
}

/**
 * Vérifie la répartition et la traduit pour l'API. Un poste ajouté qui porte le nom d'une famille devient cette
 * famille : les prestataires de la famille y sont alors rangés.
 */
export function budgetSplitFormSchema(categories: Category[]) {
  const groups = categoryGroups(categories);
  const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const rowSchema = z.object({
    postId: z.string().optional(),
    groupId: z.string().optional(),
    kind: z.enum(['group', 'custom', 'other']),
    name: z.string(),
    planned: z.string(),
    removable: z.boolean(),
  });
  return z
    .object({ rows: z.array(rowSchema) })
    .transform(({ rows }, context): SaveEventBudgetPostsInput => {
      const seen = new Set<string>();
      const posts = rows.flatMap((row, index) => {
        const addIssue = (field: 'name' | 'planned', message: string) =>
          context.addIssue({ code: 'custom', message, path: ['rows', index, field] });

        const isNew = row.kind === 'custom' && !row.postId;
        const groupId =
          row.groupId ?? (isNew ? groups.find((g) => sameName(g.name, row.name))?.id : undefined);
        const isOther = row.kind === 'other' || (isNew && sameName(row.name, OTHER_POST_LABEL));
        const identity = groupId
          ? { groupId }
          : isOther
            ? {}
            : { ...(row.postId && { id: row.postId }), label: row.name };
        const key = groupId ?? (isOther ? OTHER_POST_LABEL : row.name).trim().toLowerCase();
        if (seen.has(key) && key !== '') addIssue('name', eventFinancesMessages.postDuplicate);
        seen.add(key);

        const plannedAmount =
          row.planned.trim() === '' ? null : (eurosToCents(row.planned) ?? Number.NaN);
        const parsed = saveEventBudgetPostsInputSchema.safeParse({
          posts: [{ ...identity, plannedAmount }],
        });
        for (const issue of parsed.error?.issues ?? []) {
          addIssue(issue.path.includes('plannedAmount') ? 'planned' : 'name', issue.message);
        }
        // Sans montant, une famille souhaitée ou un « Autre » utilisé s'affiche tout seul : rien à enregistrer.
        if (plannedAmount === null && !row.removable) return [];
        return [{ ...identity, plannedAmount }];
      });
      return { posts };
    });
}

/** Encore de la place pour un poste de plus ? */
export const canAddBudgetPost = (rows: readonly unknown[]) => rows.length < EVENT_BUDGET_POSTS_MAX;
