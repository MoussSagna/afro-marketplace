import {
  dueStep,
  formatPrice,
  nextPaymentStep,
  paymentSteps,
  type BudgetDue,
  type BudgetLine,
  type BudgetPost,
  type PaymentStep,
} from '@afro/common';
import { formatDayMonthYear } from '@/lib/dates';
import { plural } from './eventDisplay';

/** « 1 devis reçu : 5 800 € », « 2 devis reçus : 12 200 € ». */
const quotesLabel = (post: BudgetPost) =>
  `${plural(post.quotes.length, 'devis reçu', 'devis reçus')} : ${formatPrice(post.quoted)}`;

/** La phrase sous le nom d'un poste : ce qu'il faut savoir en premier. '' : rien à dire de plus. */
export function budgetPostHint(post: BudgetPost): string {
  const { planned, committed } = post;
  if (planned !== null && post.over) return `${formatPrice(committed - planned)} de trop`;
  const quotes = post.quotes.length > 0 ? quotesLabel(post) : '';
  if (committed === 0) return quotes || (planned === null ? '' : 'Rien pour l’instant');
  const left =
    planned === null
      ? plural(post.lines.length, 'dépense')
      : committed === planned
        ? 'Tout est engagé'
        : `Reste ${formatPrice(planned - committed)}`;
  return quotes ? `${left} · ${quotes}` : left;
}

const PAYMENT_TITLES: Record<PaymentStep, string> = {
  full: 'Payé en une fois',
  deposit: 'Acompte payé',
  installment: 'Versement payé',
  balance: 'Solde payé',
};

/** Le nom de chaque paiement noté, du plus ancien au plus récent. */
export const paymentTitles = (line: Pick<BudgetLine, 'amount' | 'payments'>): string[] =>
  paymentSteps(line).map((step) => PAYMENT_TITLES[step]);

/** Ce qui reste à payer, et quand. */
export function dueDisplay(
  line: Pick<BudgetLine, 'source' | 'paid' | 'due'>,
  due: BudgetDue,
  today: string,
): { title: string; hint: string; late: boolean } {
  const { step, late } = dueStep(line, due, today);
  const title = { deposit: 'Acompte à payer', balance: 'Solde à payer', all: 'À payer' }[step];
  if (step === 'deposit') return { title, hint: 'Dès maintenant', late };
  if (!due.on) return { title, hint: 'Pas de date notée', late };
  const day = formatDayMonthYear(due.on);
  const when = line.source === 'booking' ? `Avant le ${day}` : `Le ${day}`;
  return { title, hint: late ? `En retard : prévu le ${day}` : when, late };
}

/** Le bouton qui note le prochain paiement. */
export const payLabel = (line: Pick<BudgetLine, 'paid' | 'due'>): string =>
  ({
    deposit: 'J’ai payé l’acompte',
    balance: 'J’ai payé le solde',
    all: 'Noter un paiement',
  })[nextPaymentStep(line)];

/** « Un poste est au-dessus : Autre. », « 2 postes sont au-dessus : Photo & vidéo et Autre. » */
export function overPostsLabel(names: string[]): string {
  const list = new Intl.ListFormat('fr-FR').format(names);
  return names.length === 1
    ? `Un poste est au-dessus : ${list}.`
    : `${names.length} postes sont au-dessus : ${list}.`;
}
