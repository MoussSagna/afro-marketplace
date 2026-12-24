import { formatPrice } from '../utils/formatPrice';
import { EVENT_TYPE_LABELS } from '../utils/labels';
import type { EventType, QuoteRequest, QuoteRequestSummary } from '../types';
import { EXPIRING_SOON_HOURS } from './providerDashboard';

/*
 * La liste « Demandes reçues » du prestataire (refonte du site, sprint 2, 15/12/2026) : les 5 onglets, la recherche,
 * le filtre par date d'événement et le tri. Tout est calculé côté client, à partir de la liste que l'API renvoie déjà.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Les 5 onglets, dans l'ordre de la maquette. */
export type ProviderRequestTab = 'toHandle' | 'quoted' | 'accepted' | 'done' | 'closed';

export const PROVIDER_REQUEST_TABS: readonly ProviderRequestTab[] = [
  'toHandle',
  'quoted',
  'accepted',
  'done',
  'closed',
];

/** Le jour (UTC) au format `AAAA-MM-JJ`, pour comparer avec `eventDate`. */
const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * L'onglet d'une demande : à traiter (`pending`), devis envoyé (`quoted`), acceptée (`accepted`, événement à venir
 * ou aujourd'hui), terminée (`accepted`, événement passé), refusée ou expirée (`declined`, `expired`, `cancelled`).
 */
export function providerRequestTab(
  request: Pick<QuoteRequest, 'status' | 'eventDate'>,
  now: Date,
): ProviderRequestTab {
  switch (request.status) {
    case 'pending':
      return 'toHandle';
    case 'quoted':
      return 'quoted';
    case 'accepted':
      return request.eventDate < isoDay(now) ? 'done' : 'accepted';
    default:
      return 'closed';
  }
}

/** Les demandes rangées par onglet. */
export function groupProviderRequests(
  requests: readonly QuoteRequestSummary[],
  now: Date,
): Record<ProviderRequestTab, QuoteRequestSummary[]> {
  const groups: Record<ProviderRequestTab, QuoteRequestSummary[]> = {
    toHandle: [],
    quoted: [],
    accepted: [],
    done: [],
    closed: [],
  };
  for (const summary of requests) groups[providerRequestTab(summary.request, now)].push(summary);
  return groups;
}

/**
 * La pastille d'une demande à traiter : « Expire dans 2 j » (moins de 48 h avant l'expiration), sinon
 * « Nouvelle » (reçue il y a moins de 48 h), sinon `null` (le statut « À traiter » habituel).
 */
export function pendingRequestFlag(
  request: Pick<QuoteRequest, 'status' | 'expiresAt' | 'createdAt'>,
  now: Date,
):
  | { kind: 'expiring'; label: string; unit: 'hour' | 'day'; count: number }
  | { kind: 'new'; label: string }
  | null {
  if (request.status !== 'pending') return null;
  const left = new Date(request.expiresAt).getTime() - now.getTime();
  if (left > 0 && left <= EXPIRING_SOON_HOURS * HOUR) {
    const unit = left < DAY ? 'hour' : 'day';
    const count = unit === 'hour' ? Math.max(1, Math.floor(left / HOUR)) : Math.floor(left / DAY);
    const label = `Expire dans ${count}\u00a0${unit === 'hour' ? 'h' : 'j'}`;
    return { kind: 'expiring', label, unit, count };
  }
  const age = now.getTime() - new Date(request.createdAt).getTime();
  if (age >= 0 && age < EXPIRING_SOON_HOURS * HOUR) return { kind: 'new', label: 'Nouvelle' };
  return null;
}

/** Le budget d'une demande : « 3 000 € – 4 500 € », « Jusqu’à 800 € », « À partir de 500 € », « Non précisé ». */
export function requestBudgetLabel({
  budgetMin,
  budgetMax,
}: Pick<QuoteRequest, 'budgetMin' | 'budgetMax'>): string {
  if (budgetMin !== undefined && budgetMax !== undefined)
    return `${formatPrice(budgetMin)} à ${formatPrice(budgetMax)}`;
  if (budgetMax !== undefined) return `Jusqu’à ${formatPrice(budgetMax)}`;
  if (budgetMin !== undefined) return `À partir de ${formatPrice(budgetMin)}`;
  return 'Non précisé';
}

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/**
 * La recherche : le prénom du client, la ville ou le type d'événement, sans tenir compte des accents.
 * `eventTypeLabels` : les types dans la langue affichée (l'app existe en anglais).
 */
export function matchesRequestSearch(
  summary: QuoteRequestSummary,
  query: string,
  eventTypeLabels: Record<EventType, string> = EVENT_TYPE_LABELS,
): boolean {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const { request, client } = summary;
  const haystack = plain(
    [
      client.firstName,
      client.lastNameInitial,
      request.eventCity,
      eventTypeLabels[request.eventType],
    ].join(' '),
  );
  return words.every((word) => haystack.includes(word));
}

/** Le filtre « Date de l'événement ». */
export type RequestDateFilter = 'all' | 'next30' | 'next90' | 'later';

/** Les choix du filtre et du tri, dans l'ordre d'affichage. */
export const REQUEST_DATE_FILTERS: readonly RequestDateFilter[] = [
  'all',
  'next30',
  'next90',
  'later',
];

export function matchesRequestDate(
  request: Pick<QuoteRequest, 'eventDate'>,
  filter: RequestDateFilter,
  now: Date,
): boolean {
  if (filter === 'all') return true;
  const today = isoDay(now);
  const in30 = isoDay(new Date(now.getTime() + 30 * DAY));
  const in90 = isoDay(new Date(now.getTime() + 90 * DAY));
  if (filter === 'next30') return request.eventDate >= today && request.eventDate <= in30;
  if (filter === 'next90') return request.eventDate >= today && request.eventDate <= in90;
  return request.eventDate > in90;
}

/** Le tri : délai le plus court (expiration), reçues récemment, ou date de l'événement la plus proche. */
export type RequestSort = 'deadline' | 'recent' | 'eventDate';

export const REQUEST_SORTS: readonly RequestSort[] = ['deadline', 'recent', 'eventDate'];

/** Le tri par défaut : le délai pour les demandes à traiter, la date de l'événement ailleurs. */
export function defaultRequestSort(tab: ProviderRequestTab): RequestSort {
  if (tab === 'toHandle') return 'deadline';
  return tab === 'closed' ? 'recent' : 'eventDate';
}

export function sortRequests<
  T extends { request: Pick<QuoteRequest, 'expiresAt' | 'createdAt' | 'eventDate'> },
>(items: readonly T[], sort: RequestSort): T[] {
  const copy = [...items];
  if (sort === 'deadline')
    copy.sort((a, b) => a.request.expiresAt.localeCompare(b.request.expiresAt));
  else if (sort === 'recent')
    copy.sort((a, b) => b.request.createdAt.localeCompare(a.request.createdAt));
  else copy.sort((a, b) => a.request.eventDate.localeCompare(b.request.eventDate));
  return copy;
}
