import { formatPrice, type BudgetPost } from '@afro/common';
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
