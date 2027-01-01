import type {
  Category,
  EventBudgetBooking,
  EventDetails,
  EventExpense,
  EventFinances,
  EventPayment,
} from '../types';
import { daysBetween } from '../utils/dates';
import { categoryGroups, providerGroupId } from '../utils/eventPlanning';
import { budgetPercent } from './event';
import { allow, deny, type RuleResult } from './ruleResult';

/*
 * Le budget détaillé d'un événement : règles pures, partagées par l'écran, le faux serveur et les tests.
 * À ne jamais confondre : un devis REÇU n'est pas une dépense ; ENGAGÉ = réservations + dépenses ajoutées
 * à la main ; PAYÉ = ce que le client a noté.
 */

/** À partir de quelle part du budget total la jauge passe à l'orange. */
export const BUDGET_WARNING_PERCENT = 80;

/** `ok` (vert), `warning` (orange, dès 80 % du total), `over` (rouge, au-delà du total). */
export type BudgetLevel = 'ok' | 'warning' | 'over';

export function budgetLevel(total: number | null, committed: number): BudgetLevel {
  if (total === null) return 'ok';
  if (committed > total) return 'over';
  return total > 0 && committed * 100 >= total * BUDGET_WARNING_PERCENT ? 'warning' : 'ok';
}

/** Une somme qui reste à payer. `on` absent : « dès maintenant » (acompte) ou pas de date notée (solde). */
export interface BudgetDue {
  kind: 'deposit' | 'balance';
  amount: number;
  on?: string;
}

/** Une dépense engagée : une réservation Wenzee, ou une dépense ajoutée à la main. */
export interface BudgetLine {
  source: 'booking' | 'manual';
  /** L'identifiant de la réservation ou de la dépense. */
  id: string;
  label: string;
  /** La demande de devis d'une réservation (son devis, la conversation). */
  quoteRequestId?: string;
  amount: number;
  paid: number;
  /** Ce qui reste à payer (jamais négatif). */
  remaining: number;
  payments: EventPayment[];
  due: BudgetDue[];
}

/** Un devis reçu, pas encore accepté : affiché, jamais compté dans l'engagé. */
export interface BudgetQuote {
  providerId: string;
  providerName: string;
  quoteRequestId: string;
  amount: number;
}

export interface BudgetPost {
  /** Stable et unique dans l'événement (clé de liste) : la famille, le poste du client, ou « other ». */
  key: string;
  kind: 'group' | 'custom' | 'other';
  groupId?: string;
  postId?: string;
  /** Le nom d'un poste créé par le client (une famille prend son nom dans le catalogue). */
  label?: string;
  planned: number | null;
  committed: number;
  quoted: number;
  /** Engagé au-delà du montant prévu. Pas d'orange pour un poste : 95 % est normal une fois réservé. */
  over: boolean;
  lines: BudgetLine[];
  quotes: BudgetQuote[];
}

export interface EventFinancesSummary {
  total: number | null;
  committed: number;
  quoted: number;
  /** Tous les paiements notés, y compris sur une réservation annulée (l'argent est bien parti). */
  paid: number;
  /** Budget restant : `total - committed`, négatif en cas de dépassement ; `null` sans total. */
  remaining: number | null;
  /** Reste à payer, dépense par dépense : un acompte versé à l'un ne paie pas l'autre. */
  toPay: number;
  percent: number | null;
  level: BudgetLevel;
  /** Le total moins les montants prévus (négatif : trop réparti) ; `null` sans total. */
  unallocated: number | null;
  posts: BudgetPost[];
  /** Tout ce qui reste à payer : les acomptes, puis par date, puis sans date. */
  due: (BudgetDue & { line: BudgetLine })[];
  /** Réservations annulées sur lesquelles un paiement est noté : à se faire rembourser. */
  cancelled: BudgetLine[];
}

const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0);
const paidOf = (payments: EventPayment[]) => sum(payments.map((p) => p.amount));

function expenseLine(expense: EventExpense): BudgetLine {
  const paid = paidOf(expense.payments);
  const remaining = Math.max(0, expense.amount - paid);
  return {
    source: 'manual',
    id: expense.id,
    label: expense.label,
    amount: expense.amount,
    paid,
    remaining,
    payments: expense.payments,
    due: remaining > 0 ? [{ kind: 'balance', amount: remaining, on: expense.dueOn }] : [],
  };
}

/** Une réservation : l'acompte du devis d'abord, puis le solde, attendu au plus tard le jour J. */
function bookingLine(booking: EventBudgetBooking): BudgetLine {
  const paid = paidOf(booking.payments);
  const remaining = Math.max(0, booking.totalAmount - paid);
  const deposit = Math.max(0, Math.min(booking.depositAmount, booking.totalAmount) - paid);
  const balance = remaining - deposit;
  return {
    source: 'booking',
    id: booking.id,
    quoteRequestId: booking.quoteRequestId,
    label: booking.providerName,
    amount: booking.totalAmount,
    paid,
    remaining,
    payments: booking.payments,
    due: [
      ...(deposit > 0 ? [{ kind: 'deposit' as const, amount: deposit }] : []),
      ...(balance > 0
        ? [{ kind: 'balance' as const, amount: balance, on: booking.eventDate }]
        : []),
    ],
  };
}

/** Acomptes d'abord, puis par date, puis ce qui n'a pas de date. */
function compareDue(a: BudgetDue, b: BudgetDue): number {
  const rank = (due: BudgetDue) => (due.kind === 'deposit' ? 0 : due.on ? 1 : 2);
  return rank(a) - rank(b) || (a.on ?? '').localeCompare(b.on ?? '');
}

/**
 * Tout l'onglet « Budget », calculé. Les postes affichés : les familles souhaitées pour l'événement, celles
 * qui ont un montant, une dépense ou un devis, puis les postes du client, puis « Autre » s'il sert.
 */
export function summarizeEventFinances({
  details,
  finances,
  categories,
}: {
  details: {
    event: Pick<EventDetails['event'], 'budgetAmount' | 'desiredGroups'>;
    providers: readonly Pick<
      EventDetails['providers'][number],
      'link' | 'provider' | 'latestQuote'
    >[];
  };
  finances: EventFinances;
  categories: Category[];
}): EventFinancesSummary {
  const OTHER = 'other';
  const groups = categoryGroups(categories);
  const knownGroups = new Set(groups.map((g) => g.id));
  const customPosts = finances.posts.filter((p) => p.label !== undefined);
  const knownPosts = new Set(customPosts.map((p) => p.id));

  const lines = new Map<string, BudgetLine[]>();
  const quotes = new Map<string, BudgetQuote[]>();
  const add = <T>(map: Map<string, T[]>, key: string, item: T) =>
    map.set(key, [...(map.get(key) ?? []), item]);
  const groupKey = (groupId: string | undefined) =>
    groupId && knownGroups.has(groupId) ? groupId : OTHER;

  const cancelled: BudgetLine[] = [];
  for (const booking of finances.bookings) {
    const line = bookingLine(booking);
    if (booking.status === 'cancelled') {
      if (line.paid > 0) cancelled.push({ ...line, remaining: 0, due: [] });
      continue;
    }
    add(lines, groupKey(providerGroupId(booking.providerCategoryIds, categories)), line);
  }
  for (const expense of finances.expenses) {
    const key =
      expense.postId && knownPosts.has(expense.postId) ? expense.postId : groupKey(expense.groupId);
    add(lines, key, expenseLine(expense));
  }
  for (const { link, provider, latestQuote } of details.providers) {
    if (latestQuote?.status !== 'sent' || !link.quoteRequestId) continue;
    add(quotes, groupKey(providerGroupId(provider.categoryIds, categories)), {
      providerId: provider.id,
      providerName: provider.displayName,
      quoteRequestId: link.quoteRequestId,
      amount: latestQuote.totalAmount,
    });
  }

  function toPost(
    key: string,
    identity: Pick<BudgetPost, 'kind' | 'groupId' | 'postId' | 'label'>,
    planned: number | null,
  ): BudgetPost {
    const own = lines.get(key) ?? [];
    const received = quotes.get(key) ?? [];
    const committed = sum(own.map((l) => l.amount));
    return {
      key,
      ...identity,
      planned,
      committed,
      quoted: sum(received.map((q) => q.amount)),
      over: planned !== null && committed > planned,
      lines: own,
      quotes: received,
    };
  }

  const desired = new Set(details.event.desiredGroups);
  const storedGroups = new Map(
    finances.posts.flatMap((p) => (p.groupId ? [[p.groupId, p] as const] : [])),
  );
  const storedOther = finances.posts.find((p) => !p.groupId && p.label === undefined);
  const isUsed = (key: string) => lines.has(key) || quotes.has(key);
  const posts = [
    ...groups
      .filter((g) => desired.has(g.id) || storedGroups.has(g.id) || isUsed(g.id))
      .map((g) =>
        toPost(
          g.id,
          { kind: 'group', groupId: g.id },
          storedGroups.get(g.id)?.plannedAmount ?? null,
        ),
      ),
    ...customPosts.map((p) =>
      toPost(p.id, { kind: 'custom', postId: p.id, label: p.label }, p.plannedAmount),
    ),
    ...(storedOther || isUsed(OTHER)
      ? [toPost(OTHER, { kind: 'other' }, storedOther?.plannedAmount ?? null)]
      : []),
  ];

  const allLines = posts.flatMap((p) => p.lines);
  const total = details.event.budgetAmount;
  const committed = sum(posts.map((p) => p.committed));
  return {
    total,
    committed,
    quoted: sum(posts.map((p) => p.quoted)),
    paid: sum([...allLines, ...cancelled].map((l) => l.paid)),
    remaining: total === null ? null : total - committed,
    toPay: sum(allLines.map((l) => l.remaining)),
    percent: total === null ? null : budgetPercent(total, committed),
    level: budgetLevel(total, committed),
    unallocated: total === null ? null : total - sum(posts.map((p) => p.planned ?? 0)),
    posts,
    due: allLines.flatMap((line) => line.due.map((due) => ({ ...due, line }))).sort(compareDue),
    cancelled,
  };
}

/** Les deux morceaux de la barre d'un poste, en % : l'engagé, puis les devis reçus. `null` sans montant prévu. */
export function budgetPostBar(
  post: Pick<BudgetPost, 'planned' | 'committed' | 'quoted'>,
): { committed: number; quoted: number } | null {
  if (!post.planned) return null;
  const percent = (amount: number) => (amount / post.planned!) * 100;
  const committed = Math.min(100, percent(post.committed));
  return { committed, quoted: Math.min(100 - committed, percent(post.quoted)) };
}

/** Ce qu'est un paiement noté : tout d'un coup, l'acompte, un versement de plus, ou le solde. */
export type PaymentStep = 'full' | 'deposit' | 'installment' | 'balance';

/** L'étape de chaque paiement noté, du plus ancien au plus récent. */
export function paymentSteps(line: Pick<BudgetLine, 'amount' | 'payments'>): PaymentStep[] {
  let paid = 0;
  return line.payments.map((payment, index) => {
    paid += payment.amount;
    if (paid >= line.amount) return index === 0 ? 'full' : 'balance';
    return index === 0 ? 'deposit' : 'installment';
  });
}

/** Une somme à payer : l'acompte, le solde, ou le tout (`all`, rien n'est encore payé). En retard après sa date. */
export function dueStep(
  line: Pick<BudgetLine, 'paid' | 'due'>,
  due: BudgetDue,
  today: string,
): { step: 'deposit' | 'balance' | 'all'; late: boolean } {
  if (due.kind === 'deposit') return { step: 'deposit', late: false };
  return {
    step: line.paid > 0 || line.due.length > 1 ? 'balance' : 'all',
    late: due.on !== undefined && due.on < today,
  };
}

/** Ce que coche le prochain paiement (« J'ai payé l'acompte », « … le solde », ou « Noter un paiement »). */
export function nextPaymentStep(
  line: Pick<BudgetLine, 'paid' | 'due'>,
): 'deposit' | 'balance' | 'all' {
  if (line.due[0]?.kind === 'deposit') return 'deposit';
  return line.paid > 0 ? 'balance' : 'all';
}

/** Ce que deviendrait le budget en acceptant un devis reçu (`amount`), rangé dans `post`. */
export function projectQuote(
  summary: Pick<EventFinancesSummary, 'total' | 'committed'>,
  post: Pick<BudgetPost, 'planned' | 'committed'>,
  amount: number,
) {
  const { total } = summary;
  const committed = summary.committed + amount;
  return {
    committed,
    percent: total === null ? null : budgetPercent(total, committed),
    level: budgetLevel(total, committed),
    /** Négatif : le budget total serait dépassé. `null` sans total. */
    remaining: total === null ? null : total - committed,
    /** Négatif : le poste serait dépassé. `null` sans montant prévu. */
    postMargin: post.planned === null ? null : post.planned - post.committed - amount,
  };
}

export type PaymentDenial = 'payment_too_high' | 'payment_in_future';

/**
 * Noter un paiement : jamais plus que ce qui reste à payer, et pas dans le futur. Le serveur compte en UTC :
 * on accepte « demain » en UTC, qui est déjà aujourd'hui à Paris après minuit.
 */
export function canRecordPayment(
  payment: { amount: number; paidOn: string },
  remaining: number,
  today: string,
): RuleResult<PaymentDenial> {
  if (payment.amount > remaining) {
    return deny('payment_too_high', 'Ce paiement dépasse ce qui reste à payer.');
  }
  if (daysBetween(today, payment.paidOn) > 1) {
    return deny('payment_in_future', 'La date du paiement ne peut pas être dans le futur.');
  }
  return allow();
}
