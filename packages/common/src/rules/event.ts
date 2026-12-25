import type {
  EventBudget,
  EventCounts,
  EventDetails,
  EventPeriod,
  EventProviderStatus,
  EventStatus,
  EventType,
  PlannedEvent,
  PlannedEventType,
  QuoteRequestStatus,
} from '../types';
import { daysBetween } from '../utils/dates';
import { allow, deny, type RuleResult } from './ruleResult';

/*
 * Planificateur d'événements : règles pures (pas de réseau, pas d'horloge).
 * Rappel métier : on ajoute des prestataires, on leur demande un devis, on compare et on
 * « retient ». Retenir n'est PAS réserver : la réservation passe toujours par l'acceptation
 * d'un devis (règle n° 6).
 */

/**
 * Le statut d'un prestataire dans un événement, déduit de la demande de devis liée :
 * aucune demande → « Ajouté » ; en attente → « Devis demandé » ; devis envoyé → « Devis reçu »
 * (« Retenu » si le client l'a retenu) ; devis accepté → « Réservé » ;
 * déclinée, expirée ou annulée → « Sans suite ».
 */
export function computeEventProviderStatus(link: {
  retained: boolean;
  quoteRequestStatus?: QuoteRequestStatus;
}): EventProviderStatus {
  switch (link.quoteRequestStatus) {
    case undefined:
      return 'added';
    case 'pending':
      return 'requested';
    case 'quoted':
      return link.retained ? 'retained' : 'received';
    case 'accepted':
      return 'booked';
    default:
      return 'closed';
  }
}

/** Les 4 indicateurs du détail (et des cartes de « Mes événements »). */
export function countEventProviders(statuses: EventProviderStatus[]): EventCounts {
  const count = (...wanted: EventProviderStatus[]) =>
    statuses.filter((s) => wanted.includes(s)).length;
  return {
    providers: statuses.length,
    requested: count('requested', 'received', 'retained', 'booked', 'closed'),
    received: count('received', 'retained', 'booked'),
    retained: count('retained', 'booked'),
  };
}

/**
 * Le statut d'un événement : « Passé » après sa date ; « Devis en cours » quand des devis sont
 * demandés et qu'il ne reste plus de prestataire seulement ajouté ; sinon « En préparation ».
 */
export function computeEventStatus(
  event: Pick<PlannedEvent, 'date'>,
  statuses: EventProviderStatus[],
  today: string,
): EventStatus {
  if (daysBetween(today, event.date) < 0) return 'past';
  if (statuses.includes('requested') && !statuses.includes('added')) return 'quotes';
  return 'preparation';
}

/**
 * La période d'un événement par rapport à aujourd'hui (jours ISO, en UTC) : `ongoing` le jour même,
 * `past` avant, `upcoming` après. Règle pure : on passe `today`, elle ne lit pas l'horloge.
 * Différente de `computeEventStatus` (préparation, devis en cours, passé), que l'app utilise et qui ne change pas.
 */
export function eventPeriod(date: string, today: string): EventPeriod {
  const days = daysBetween(today, date);
  if (days === 0) return 'ongoing';
  return days < 0 ? 'past' : 'upcoming';
}

/** La date d'un événement : aujourd'hui ou plus tard (les devis, eux, exigent demain au plus tôt). */
export function isValidEventDate(date: string, today: string): boolean {
  return daysBetween(today, date) >= 0;
}

/** On demande un devis à un prestataire « Ajouté », ou de nouveau après une demande sans suite. */
export function canRequestEventQuote(status: EventProviderStatus): boolean {
  return status === 'added' || status === 'closed';
}

export type RetainDenial = 'no_quote_yet' | 'already_booked';

/** Retenir n'a de sens qu'après avoir reçu un devis (et tant qu'il n'est pas accepté). */
export function canRetainEventProvider(status: EventProviderStatus): RuleResult<RetainDenial> {
  if (status === 'booked') {
    return deny('already_booked', 'Ce devis est déjà accepté : la réservation est confirmée.');
  }
  if (status !== 'received' && status !== 'retained') {
    return deny('no_quote_yet', 'Tu pourras retenir ce prestataire une fois son devis reçu.');
  }
  return allow();
}

/** Les types du planificateur n'existent pas tous dans les demandes de devis. */
export function toQuoteEventType(type: PlannedEventType): EventType {
  switch (type) {
    case 'wedding':
    case 'baptism':
    case 'birthday':
      return type;
    case 'conference':
      return 'corporate';
    default:
      return 'other';
  }
}

/** La fourchette de budget, en centimes, pour la demande de devis. */
export function budgetRangeOf(budget?: EventBudget): { budgetMin?: number; budgetMax?: number } {
  switch (budget) {
    case 'under_1000':
      return { budgetMax: 100_000 };
    case '1000_3000':
      return { budgetMin: 100_000, budgetMax: 300_000 };
    case '3000_5000':
      return { budgetMin: 300_000, budgetMax: 500_000 };
    case '5000_10000':
      return { budgetMin: 500_000, budgetMax: 1_000_000 };
    case '10000_20000':
      return { budgetMin: 1_000_000, budgetMax: 2_000_000 };
    case 'over_20000':
      return { budgetMin: 2_000_000 };
    default:
      return {};
  }
}

/**
 * La fourchette déduite du budget exact (en centimes), celle que voient les prestataires. Mêmes bornes
 * que `budgetRangeOf` : la borne basse est comprise (3 000 € → « 3 000 – 5 000 € »).
 * Pas de montant (`null` ou absent) : « undecided ».
 */
export function budgetRangeFromAmount(amount: number | null | undefined): EventBudget {
  if (amount === null || amount === undefined) return 'undecided';
  if (amount < 100_000) return 'under_1000';
  if (amount < 300_000) return '1000_3000';
  if (amount < 500_000) return '3000_5000';
  if (amount < 1_000_000) return '5000_10000';
  if (amount < 2_000_000) return '10000_20000';
  return 'over_20000';
}

/**
 * Le budget à enregistrer (fourchette + montant exact) à partir du formulaire :
 * - le montant est envoyé (site, nouveau parcours) : la fourchette en est déduite ;
 * - il ne l'est pas (app mobile d'avant ce champ, qui envoie seulement la fourchette) : on garde le
 *   montant existant s'il donne toujours la fourchette envoyée, sinon on l'efface (la personne a
 *   changé de fourchette : l'ancien montant n'est plus vrai).
 */
export function resolveEventBudget(
  input: { budget?: EventBudget; budgetAmount?: number | null },
  existing?: { budgetAmount: number | null },
): { budget?: EventBudget; budgetAmount: number | null } {
  if (input.budgetAmount !== undefined) {
    return { budget: budgetRangeFromAmount(input.budgetAmount), budgetAmount: input.budgetAmount };
  }
  const kept = existing?.budgetAmount ?? null;
  if (kept !== null && budgetRangeFromAmount(kept) === input.budget) {
    return { budget: input.budget, budgetAmount: kept };
  }
  return { budget: input.budget, budgetAmount: null };
}

/** Le budget d'un événement, en centimes (carte « Budget » de « Mon événement »). */
export interface EventBudgetSummary {
  /** Le budget exact du client ; `null` s'il n'en a pas donné. */
  total: number | null;
  /** Engagé : les devis acceptés (réservations) et les dépenses ajoutées à la main. */
  committed: number;
  /**
   * Devis reçus : la somme des derniers devis envoyés mais pas encore acceptés. Ne compte PAS dans
   * l'engagé (question n° 82 : seul un devis accepté est engagé) ; affiché à part, à titre indicatif.
   */
  pending: number;
  /** Ce qui reste : `total - committed`, négatif en cas de dépassement ; `null` sans total. */
  remaining: number | null;
  overBudget: boolean;
  /** La part engagée, en pourcentage arrondi (peut dépasser 100) ; `null` sans total. */
  percent: number | null;
}

/** Ce dont `computeEventBudget` a besoin : le budget exact et le dernier devis de chaque prestataire. */
export interface EventBudgetInput {
  event: Pick<PlannedEvent, 'budgetAmount'>;
  providers: readonly Pick<EventDetails['providers'][number], 'latestQuote'>[];
  /** La somme des dépenses ajoutées à la main (`EventSummary.manualExpenses`). */
  manualExpenses?: number;
}

/**
 * La part engagée d'un budget, en % arrondi (peut dépasser 100). Budget de 0 : 100 si quelque chose est
 * engagé, sinon 0. Utilisé par `computeEventBudget` et par la carte de « Mes événements ».
 */
export function budgetPercent(total: number, committed: number): number {
  if (total === 0) return committed > 0 ? 100 : 0;
  return Math.round((committed * 100) / total);
}

export function computeEventBudget(details: EventBudgetInput): EventBudgetSummary {
  const sumOf = (status: 'accepted' | 'sent') =>
    details.providers.reduce(
      (sum, p) => sum + (p.latestQuote?.status === status ? p.latestQuote.totalAmount : 0),
      0,
    );
  const committed = sumOf('accepted') + (details.manualExpenses ?? 0);
  const pending = sumOf('sent');
  const total = details.event.budgetAmount;
  if (total === null) {
    return { total: null, committed, pending, remaining: null, overBudget: false, percent: null };
  }
  return {
    total,
    committed,
    pending,
    remaining: total - committed,
    overBudget: committed > total,
    percent: budgetPercent(total, committed),
  };
}

/**
 * Le budget du résumé d'un événement (`EventSummary.budget`, carte de « Mes événements ») : `total` et
 * `committed` de `computeEventBudget`, sans deuxième formule. Utilisé par le faux serveur et par Supabase.
 */
export function summarizeEventBudget(details: EventBudgetInput): {
  total: number | null;
  committed: number;
} {
  const { total, committed } = computeEventBudget(details);
  return { total, committed };
}

/**
 * Où en est un prestataire dans le budget (onglet Budget de « Mon événement ») :
 * - `committed` : son dernier devis est accepté (compté dans « Engagé ») ;
 * - `quoted` : son dernier devis est envoyé, pas encore accepté (« Devis reçu », pas engagé) ;
 * - `waiting` : demande envoyée, pas encore de devis ;
 * - `null` : rien à afficher (pas encore contacté, ou devis refusé, expiré, demande close).
 */
export type EventBudgetLineState = 'committed' | 'quoted' | 'waiting';

export function eventBudgetLineState(
  entry: Pick<EventDetails['providers'][number], 'status' | 'latestQuote'>,
): EventBudgetLineState | null {
  const quote = entry.latestQuote?.status;
  if (quote === 'accepted') return 'committed';
  if (quote === 'sent') return 'quoted';
  if (!quote && entry.status === 'requested') return 'waiting';
  return null;
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Le message envoyé avec chaque demande de devis. Celui du client s'il en a écrit un
 * (20 caractères minimum, comme une demande classique), sinon une présentation de l'événement.
 */
export function buildEventQuoteMessage(
  event: Pick<PlannedEvent, 'name' | 'date' | 'city' | 'guestCount' | 'description'>,
  message?: string,
): string {
  const written = message?.trim() ?? '';
  if (written.length >= 20) return written;
  const day = dateFormatter.format(new Date(`${event.date}T00:00:00Z`));
  const parts = [
    `Bonjour, nous organisons « ${event.name} » le ${day} à ${event.city}, pour ${event.guestCount} invité${event.guestCount > 1 ? 's' : ''}.`,
    event.description.trim(),
    written,
    'Pourriez-vous nous envoyer un devis ? Merci !',
  ];
  return parts.filter(Boolean).join('\n\n');
}

const weekdayFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Le message prérempli de la page « Demander un devis » quand un événement est choisi (20/12/2026) :
 * le client n'a plus qu'à le relire ou à le compléter. Le jour de la semaine est écrit (« vendredi 5 mars
 * 2027 ») ; la formule n'apparaît que si elle est choisie.
 */
export function buildProviderQuoteDraft({
  event,
  providerName,
  offeringTitle,
}: {
  event: Pick<PlannedEvent, 'name' | 'date' | 'city' | 'guestCount'>;
  providerName: string;
  offeringTitle?: string;
}): string {
  const day = weekdayFormatter.format(new Date(`${event.date}T00:00:00Z`));
  const guests = `${event.guestCount} invité${event.guestCount > 1 ? 's' : ''}`;
  return [
    `Bonjour ${providerName},`,
    [
      `Nous organisons « ${event.name} » le ${day} à ${event.city}, pour environ ${guests}.`,
      offeringTitle && `Votre formule « ${offeringTitle} » nous intéresse.`,
    ]
      .filter(Boolean)
      .join(' '),
    'Pourriez-vous nous envoyer un devis ? Merci !',
  ].join('\n\n');
}

/** La dernière phrase du message prérempli : les précisions s'ajoutent juste avant. */
const DRAFT_CLOSING = 'Pourriez-vous nous envoyer un devis ? Merci !';

/**
 * Ajoute une précision au message (« Horaires : »), juste avant la phrase de fin s'il l'a encore, sinon
 * à la fin. Renvoie le message et la position du curseur (après « Horaires : ») pour écrire tout de suite.
 */
export function addQuoteDraftDetail(
  message: string,
  label: string,
): { message: string; cursor: number } {
  const line = `${label} : `;
  const at = message.lastIndexOf(DRAFT_CLOSING);
  if (at === -1) {
    const before = message.trimEnd();
    const text = `${before}${before ? '\n' : ''}${line}`;
    return { message: text, cursor: text.length };
  }
  const before = message.slice(0, at);
  const head = `${before}${line}`;
  return { message: `${head}\n\n${message.slice(at)}`, cursor: head.length };
}
