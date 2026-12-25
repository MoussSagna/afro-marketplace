import {
  budgetPostName,
  formatPrice,
  quoteDaysLeft,
  type BudgetPost,
  type Category,
  type cancellationDeadlines,
} from '@afro/common';
import { formatDayMonth } from '@/lib/dates';
import { plural } from './eventDisplay';

export const compareUrl = (eventId: string, categorySlug: string) =>
  `/evenements/${eventId}/comparer/${categorySlug}`;

/**
 * Le métier au singulier et au pluriel, pour les sous-catégories qui nomment des personnes (« Traiteurs »). Les
 * autres (« Danse », « Maquillage »…) gardent leur nom entre guillemets : « Comparer les Danse » n'existe pas.
 */
const TRADES: Record<string, [one: string, many: string]> = {
  'wedding-planners': ['wedding planner', 'wedding planners'],
  'coordinateurs-jour-j': ['coordinateur', 'coordinateurs'],
  officiants: ['officiant', 'officiants'],
  traiteurs: ['traiteur', 'traiteurs'],
  'mixologues-barmans': ['barman', 'barmans'],
  'food-trucks': ['food truck', 'food trucks'],
  'tailleurs-couturieres': ['tailleur', 'tailleurs'],
  stylistes: ['styliste', 'stylistes'],
  decorateurs: ['décorateur', 'décorateurs'],
  fleuristes: ['fleuriste', 'fleuristes'],
  dj: ['DJ', 'DJ'],
  photographes: ['photographe', 'photographes'],
  videastes: ['vidéaste', 'vidéastes'],
  photobooths: ['photobooth', 'photobooths'],
};

type CategoryName = Pick<Category, 'slug' | 'name'>;

/** « Comparer les traiteurs », « Comparer les devis « Danse » ». */
export function compareTitle({ slug, name }: CategoryName): string {
  const trade = TRADES[slug];
  return trade ? `Comparer les ${trade[1]}` : `Comparer les devis « ${name} »`;
}

/** « Compare tes 3 devis de traiteur », « … d’officiant », « Compare tes 2 devis « Danse » ». */
export function compareCardTitle({ slug, name }: CategoryName, count: number): string {
  const trade = TRADES[slug]?.[0];
  const what = !trade ? `« ${name} »` : /^[aeiouhéè]/.test(trade) ? `d’${trade}` : `de ${trade}`;
  return `Compare tes ${count} devis ${what}`;
}

/** « Budget traiteur & boissons ». */
export function postBudgetTitle(
  post: Pick<BudgetPost, 'groupId' | 'label'>,
  categories: readonly Category[],
): string {
  const name = budgetPostName(post, categories);
  return `Budget ${name.charAt(0).toLowerCase()}${name.slice(1)}`;
}

/** « 200 € de marge », « 450 € de trop », « Pile le montant prévu ». */
export const marginLabel = (margin: number) =>
  margin === 0
    ? 'Pile le montant prévu'
    : `${formatPrice(Math.abs(margin))} ${margin < 0 ? 'de trop' : 'de marge'}`;

/** « Prévenir les deux autres traiteurs ? », « Prévenir l’autre prestataire ? » (métier sans nom de personne). */
export function warnOthersTitle({ slug }: Pick<Category, 'slug'>, count: number): string {
  const [one, many] = TRADES[slug] ?? ['prestataire', 'prestataires'];
  if (count === 1) return `Prévenir l’autre ${one} ?`;
  const inWords = ['deux', 'trois', 'quatre', 'cinq', 'six'][count - 2] ?? count;
  return `Prévenir les ${inWords} autres ${many} ?`;
}

/** « dernier jour », « encore 11 jours ». */
export function daysLeftLabel(validUntil: string, today: string): string {
  const days = quoteDaysLeft(validUntil, today);
  return days === 0 ? 'dernier jour' : `encore ${plural(days, 'jour')}`;
}

/** « Remboursé en entier jusqu’au 8 févr., à moitié jusqu’au 24 févr. » (échéances encore à venir). */
export function refundLabel(deadlines: ReturnType<typeof cancellationDeadlines>): string {
  if (deadlines.length === 0) return 'Rien ne serait remboursé à cette date';
  const parts = deadlines.map(({ refundPercent, until }) => {
    const share =
      refundPercent === 100
        ? 'en entier'
        : refundPercent === 50
          ? 'à moitié'
          : `à ${refundPercent} %`;
    return `${share} jusqu’au ${formatDayMonth(until)}`;
  });
  return `Remboursé ${parts.join(', ')}`;
}

/** « Yaoundé Grill n’a pas encore répondu. Son devis s’ajoutera ici. » : la fin de la phrase. */
export const waitingLabel = (count: number) =>
  count > 1
    ? 'n’ont pas encore répondu. Leurs devis s’ajouteront ici.'
    : 'n’a pas encore répondu. Son devis s’ajoutera ici.';

/** « A », « A et B », « A, B et C ». */
export const joinNames = (names: string[]) => new Intl.ListFormat('fr-FR').format(names);
