import {
  isInArchiveView,
  selectionText,
  type ConversationSummary,
  type QuoteRequestStatus,
  type Side,
} from '@afro/common';

/** Les pastilles de filtre de la liste, dans l'ordre. Valeur de `?filtre=` (absente : « Toutes »). */
export type ConversationFilter =
  'toutes' | 'non-lus' | 'demandes' | 'devis' | 'reservations' | 'archivees';

export const CONVERSATION_FILTERS: readonly { id: ConversationFilter; label: string }[] = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'non-lus', label: 'Non lus' },
  { id: 'devis', label: 'Devis' },
  { id: 'reservations', label: 'Réservations' },
  // Les conversations que j'ai archivées (mode sélection) : seulement ici, plus dans les autres filtres.
  { id: 'archivees', label: selectionText('filterArchived') },
];

/**
 * « Demandes » : les conversations dont la demande attend ma réponse (à traiter). Seulement dans la messagerie
 * de l'espace pro sur ordinateur (sprint 7, 16/12/2026), juste après « Non lus ».
 */
export const REQUESTS_FILTER: { id: ConversationFilter; label: string } = {
  id: 'demandes',
  label: 'Demandes',
};

/** Le filtre lu dans l'adresse ; une valeur inconnue revient à « Toutes ». */
export function conversationFilterFrom(value: string | null): ConversationFilter {
  if (value === REQUESTS_FILTER.id) return REQUESTS_FILTER.id;
  return CONVERSATION_FILTERS.find((f) => f.id === value)?.id ?? 'toutes';
}

/**
 * Une ligne de la liste : le résumé de la conversation, et le statut de la demande de devis liée s'il est
 * connu. Le résumé (`ConversationSummary`) ne contient pas ce statut : on le prend dans la liste des
 * demandes (`useQuoteRequests`, la même que « Mes demandes »), sans changer l'API.
 */
export interface ConversationRow {
  summary: ConversationSummary;
  status?: QuoteRequestStatus;
}

/** Le nom affiché : le client pense « Saveurs de Dakar », le prestataire pense « Aïssatou D. ». */
export function conversationName(summary: ConversationSummary, side: Side): string {
  return side === 'client'
    ? summary.providerName
    : `${summary.otherParticipant.firstName} ${summary.otherParticipant.lastNameInitial}`;
}

/** Associe à chaque conversation le statut de sa demande (par l'id de la demande). */
export function withRequestStatus(
  summaries: readonly ConversationSummary[],
  statusByRequestId: ReadonlyMap<string, QuoteRequestStatus>,
): ConversationRow[] {
  return summaries.map((summary) => ({
    summary,
    status: statusByRequestId.get(summary.conversation.quoteRequestId),
  }));
}

/** Minuscules, sans accents : « Douceurs Créoles » se trouve en tapant « creole ». */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

/**
 * Les lignes gardées par le filtre et la recherche (côté navigateur, sur la liste déjà chargée) :
 * - « Non lus » : `unreadCount > 0` ;
 * - « Demandes » : la demande attend la réponse du prestataire (`pending`) ;
 * - « Devis » : un devis attend une réponse (demande `quoted`) ;
 * - « Réservations » : la demande est acceptée (`accepted`) ;
 * - « Archivées » : celles que j'ai archivées, qui n'apparaissent dans aucun autre filtre ;
 * - la recherche porte sur le nom affiché.
 */
export function filterConversations(
  rows: readonly ConversationRow[],
  filter: ConversationFilter,
  query: string,
  side: Side,
): ConversationRow[] {
  const needle = normalize(query);
  return rows.filter((row) => {
    if (needle && !normalize(conversationName(row.summary, side)).includes(needle)) return false;
    if (!isInArchiveView(row.summary, filter === 'archivees')) return false;
    switch (filter) {
      case 'toutes':
      case 'archivees':
        return true;
      case 'non-lus':
        return row.summary.unreadCount > 0;
      case 'demandes':
        return row.status === 'pending';
      case 'devis':
        return row.status === 'quoted';
      case 'reservations':
        return row.status === 'accepted';
    }
  });
}

/** Le nombre de conversations dont la demande est à traiter (la pastille de « Demandes »). */
export function pendingRequestConversationCount(rows: readonly ConversationRow[]): number {
  return rows.filter((row) => !row.summary.archived && row.status === 'pending').length;
}

/** Le nombre de conversations non lues (la pastille de « Non lus », archivées non comprises). */
export function unreadConversationCount(rows: readonly ConversationRow[]): number {
  return rows.filter((row) => !row.summary.archived && row.summary.unreadCount > 0).length;
}

export type ConversationTagTone = 'quote' | 'booked' | 'pending';

/**
 * La petite étiquette d'état à côté du nom, selon le côté qui regarde. Rien pour une demande close
 * (déclinée, expirée, annulée) ou dont le statut est inconnu.
 */
export function conversationTag(
  status: QuoteRequestStatus | undefined,
  side: Side,
): { label: string; tone: ConversationTagTone } | null {
  switch (status) {
    case 'pending':
      return { label: side === 'client' ? 'Demande envoyée' : 'À traiter', tone: 'pending' };
    case 'quoted':
      return { label: side === 'client' ? 'Devis reçu' : 'Devis envoyé', tone: 'quote' };
    case 'accepted':
      return { label: 'Réservé', tone: 'booked' };
    default:
      return null;
  }
}

const dayKey = new Intl.DateTimeFormat('fr-FR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Europe/Paris',
});
const dayLabel = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Paris',
});
const dayLabelWithYear = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

/**
 * Le séparateur de jour du fil : « Aujourd'hui », « Hier », sinon « lun. 7 déc. » (avec l'année si ce
 * n'est pas l'année en cours). Les jours sont ceux de Paris, comme les heures affichées.
 */
export function messageDayLabel(isoDateTime: string, now: Date = new Date()): string {
  const date = new Date(isoDateTime);
  const key = dayKey.format(date);
  if (key === dayKey.format(now)) return 'Aujourd’hui';
  if (key === dayKey.format(new Date(now.getTime() - 86_400_000))) return 'Hier';
  const sameYear = key.slice(-4) === dayKey.format(now).slice(-4);
  return (sameYear ? dayLabel : dayLabelWithYear).format(date);
}
