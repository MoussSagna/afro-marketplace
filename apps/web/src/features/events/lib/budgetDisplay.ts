import {
  formatPrice,
  type BudgetDue,
  type BudgetLine,
  type BudgetPost,
  type EventPaymentMethod,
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

/** Les deux morceaux de la barre d'un poste, en % : l'engagé, puis les devis reçus. `null` sans montant prévu. */
export function budgetPostBar(post: BudgetPost): { committed: number; quoted: number } | null {
  if (!post.planned) return null;
  const percent = (amount: number) => (amount / post.planned!) * 100;
  const committed = Math.min(100, percent(post.committed));
  return { committed, quoted: Math.min(100 - committed, percent(post.quoted)) };
}

/** Le nom de chaque paiement noté, du plus ancien au plus récent. */
export function paymentTitles(line: Pick<BudgetLine, 'amount' | 'payments'>): string[] {
  let paid = 0;
  return line.payments.map((payment, index) => {
    paid += payment.amount;
    if (paid >= line.amount) return index === 0 ? 'Payé en une fois' : 'Solde payé';
    return index === 0 ? 'Acompte payé' : 'Versement payé';
  });
}

/** Ce qui reste à payer, et quand. */
export function dueDisplay(
  line: Pick<BudgetLine, 'source' | 'paid' | 'due'>,
  due: BudgetDue,
  today: string,
): { title: string; hint: string; late: boolean } {
  if (due.kind === 'deposit') {
    return { title: 'Acompte à payer', hint: 'Dès maintenant', late: false };
  }
  const title = line.paid > 0 || line.due.length > 1 ? 'Solde à payer' : 'À payer';
  if (!due.on) return { title, hint: 'Pas de date notée', late: false };
  const day = formatDayMonthYear(due.on);
  const late = due.on < today;
  const when = line.source === 'booking' ? `Avant le ${day}` : `Le ${day}`;
  return { title, hint: late ? `En retard : prévu le ${day}` : when, late };
}

/** Le bouton qui note le prochain paiement. */
export function payLabel(line: Pick<BudgetLine, 'paid' | 'due'>): string {
  if (line.due[0]?.kind === 'deposit') return 'J’ai payé l’acompte';
  return line.paid > 0 ? 'J’ai payé le solde' : 'Noter un paiement';
}

export const PAYMENT_METHOD_LABELS: Record<EventPaymentMethod, string> = {
  transfer: 'Virement',
  card: 'Carte',
  cash: 'Espèces',
  other: 'Autre',
};

/** « Un poste est au-dessus : Autre. », « 2 postes sont au-dessus : Photo & vidéo et Autre. » */
export function overPostsLabel(names: string[]): string {
  const list = new Intl.ListFormat('fr-FR').format(names);
  return names.length === 1
    ? `Un poste est au-dessus : ${list}.`
    : `${names.length} postes sont au-dessus : ${list}.`;
}
