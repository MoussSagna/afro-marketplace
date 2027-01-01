import type {
  CancellationPolicy,
  Category,
  EventDetails,
  Quote,
  QuoteRequest,
  QuoteRequestSummary,
} from '../types';
import { addDays, daysBetween } from '../utils/dates';
import { CANCELLATION_POLICIES } from './cancellation';

/*
 * Comparer les devis reçus pour un événement : règles pures. On compare des prestataires du MÊME métier (leur
 * première sous-catégorie) : un DJ ne se compare pas à une troupe de danse, même famille « Musique & animation ».
 */

type EventProviderEntry = EventDetails['providers'][number];
/** Un prestataire dont on a reçu un devis (encore valable ou expiré). */
export type ReceivedQuoteEntry = EventProviderEntry & {
  latestQuote: NonNullable<EventProviderEntry['latestQuote']>;
};

export interface EventQuoteGroup {
  category: Category;
  /** Les devis encore valables, du moins cher au plus cher, puis les devis expirés. */
  received: ReceivedQuoteEntry[];
  /** Ceux qui n'ont pas encore répondu. */
  waiting: EventProviderEntry[];
  /** Ceux déjà réservés pour ce métier. */
  booked: EventProviderEntry[];
}

const isReceived = (entry: EventProviderEntry): entry is ReceivedQuoteEntry =>
  (entry.status === 'received' || entry.status === 'retained') &&
  (entry.latestQuote?.status === 'sent' || entry.latestQuote?.status === 'expired');

/** Un devis refusé, remplacé ou accepté n'est plus à comparer. */
export function groupEventQuotes(
  providers: readonly EventProviderEntry[],
  categories: readonly Category[],
): EventQuoteGroup[] {
  return categories
    .map((category) => {
      const entries = providers.filter((p) => p.provider.categoryIds[0] === category.id);
      const expired = (e: ReceivedQuoteEntry) => (e.latestQuote.status === 'expired' ? 1 : 0);
      return {
        category,
        received: entries
          .filter(isReceived)
          .sort(
            (a, b) =>
              expired(a) - expired(b) || a.latestQuote.totalAmount - b.latestQuote.totalAmount,
          ),
        waiting: entries.filter((e) => e.status === 'requested'),
        booked: entries.filter((e) => e.latestQuote?.status === 'accepted'),
      };
    })
    .filter((group) => group.received.length + group.waiting.length > 0);
}

/** Les devis d'un groupe que l'on peut encore accepter. */
export const validQuotes = (group: Pick<EventQuoteGroup, 'received'>) =>
  group.received.filter((e) => e.latestQuote.status === 'sent');

/** On propose de comparer dès 2 devis reçus, si l'un d'eux au moins peut encore être accepté. */
export const isWorthComparing = (group: Pick<EventQuoteGroup, 'received'>) =>
  group.received.length >= 2 && validQuotes(group).length >= 1;

/** Un devis à comparer : une colonne. */
export interface CompareColumn {
  entry: ReceivedQuoteEntry;
  request: QuoteRequest;
  quote: Quote;
  conversationId: string;
  expired: boolean;
}

/** Les colonnes du comparateur : le devis complet (lignes, acompte, conditions) est dans la demande liée. */
export function compareColumns(
  { received }: Pick<EventQuoteGroup, 'received'>,
  requests: readonly QuoteRequestSummary[],
): CompareColumn[] {
  return received.flatMap((entry) => {
    const summary = requests.find((r) => r.request.id === entry.link.quoteRequestId);
    return summary?.latestQuote
      ? [
          {
            entry,
            request: summary.request,
            quote: summary.latestQuote,
            conversationId: summary.conversationId,
            expired: entry.latestQuote.status === 'expired',
          },
        ]
      : [];
  });
}

const columnId = (column: CompareColumn) => column.entry.provider.id;

/** Les prestataires choisis à gauche et à droite sur un téléphone (rien au départ). */
export type ComparePick = readonly [left?: string, right?: string];

/** Les deux devis face à face. Un devis choisi peut disparaître (refusé, retiré) : le premier disponible le remplace. */
export function comparePair(columns: CompareColumn[], picked: ComparePick): CompareColumn[] {
  const left =
    columns.find((c) => columnId(c) === picked[0]) ??
    columns.find((c) => columnId(c) !== picked[1]) ??
    columns[0];
  const right =
    columns.find((c) => columnId(c) === picked[1] && c !== left) ?? columns.find((c) => c !== left);
  return [left, right].filter((c) => c !== undefined);
}

/** Choisir un devis d'un côté. Celui déjà affiché de l'autre côté échange les deux colonnes. */
export function pickCompared(pair: CompareColumn[], side: 0 | 1, id: string): ComparePick {
  const current = pair.map(columnId);
  const other = current[1 - side] === id ? current[side] : current[1 - side];
  return side === 0 ? [id, other] : [other, id];
}

/**
 * « Le moins cher » et « Le mieux noté » (identifiants de prestataires), parmi les devis encore valables.
 * Rien s'il n'y a qu'un devis, ou en cas d'égalité : à note égale, celui qui a le plus d'avis l'emporte.
 */
export function quoteHighlights(group: Pick<EventQuoteGroup, 'received'>): {
  cheapestId?: string;
  bestRatedId?: string;
} {
  const valid = validQuotes(group);
  if (valid.length < 2) return {};
  const byPrice = (a: ReceivedQuoteEntry, b: ReceivedQuoteEntry) =>
    a.latestQuote.totalAmount - b.latestQuote.totalAmount;
  const byRating = (a: ReceivedQuoteEntry, b: ReceivedQuoteEntry) =>
    b.provider.ratingAverage - a.provider.ratingAverage ||
    b.provider.ratingCount - a.provider.ratingCount;
  const first = (entries: ReceivedQuoteEntry[], compare: typeof byPrice) => {
    const [best, second] = [...entries].sort(compare);
    return best && (!second || compare(best, second) !== 0) ? best.provider.id : undefined;
  };
  return {
    cheapestId: first(valid, byPrice),
    bestRatedId: first(
      valid.filter((e) => e.provider.ratingCount > 0),
      byRating,
    ),
  };
}

/** Le message reçu par les prestataires non choisis (écrit aussi dans la fonction SQL `decline_other_quotes`). */
export const otherProviderChosenMessage = (clientFirstName: string) =>
  `${clientFirstName} a choisi un autre prestataire. Merci pour ton devis.`;

/** À partir de combien de jours restants on prévient qu'un devis va expirer. */
export const QUOTE_EXPIRING_DAYS = 7;

/** Jours restants pour accepter : 0 = dernier jour ; négatif = expiré. */
export const quoteDaysLeft = (validUntil: string, today: string) => daysBetween(today, validUntil);

/**
 * Les conditions d'annulation en dates (« remboursé en entier jusqu'au 8 février »). Une échéance déjà passée
 * est retirée : la liste est vide quand plus rien ne serait remboursé.
 */
export function cancellationDeadlines(
  policy: CancellationPolicy,
  eventDate: string,
  today: string,
): { refundPercent: number; until: string }[] {
  return CANCELLATION_POLICIES[policy].tiers
    .map(({ minDaysBefore, refundPercent }) => ({
      refundPercent,
      until: addDays(eventDate, -minDaysBefore),
    }))
    .filter(({ until }) => until >= today);
}
