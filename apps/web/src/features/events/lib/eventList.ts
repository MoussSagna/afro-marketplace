import {
  budgetPercent,
  daysBetween,
  eventPeriod,
  type EventPeriod,
  type EventSummary,
} from '@afro/common';

/**
 * « Mes événements » : filtres par période, recherche et tri. Fonctions pures (le jour est passé en
 * paramètre), testées dans `eventList.test.ts`.
 */

/** Les filtres, dans l'ordre des puces. `tous` n'est pas écrit dans l'adresse. */
export const EVENT_FILTERS = ['tous', 'a-venir', 'en-cours', 'passes'] as const;
export type EventFilter = (typeof EVENT_FILTERS)[number];

export const EVENT_FILTER_LABELS: Record<EventFilter, string> = {
  tous: 'Tous',
  'a-venir': 'À venir',
  'en-cours': 'En cours',
  passes: 'Passés',
};

/** Le paramètre d'adresse du filtre : `?filtre=a-venir|en-cours|passes`. */
export const EVENT_FILTER_PARAM = 'filtre';

const FILTER_PERIODS: Record<Exclude<EventFilter, 'tous'>, EventPeriod> = {
  'a-venir': 'upcoming',
  'en-cours': 'ongoing',
  passes: 'past',
};

/** Le filtre lu dans l'adresse ; une valeur inconnue (ou absente) revient à « Tous ». */
export function filterFromParam(value: string | null): EventFilter {
  return EVENT_FILTERS.includes(value as EventFilter) ? (value as EventFilter) : 'tous';
}

/** Minuscules, sans accents ni espaces autour : « Soirée » et « soiree » se trouvent. */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/** La recherche porte sur le nom et la ville ; vide, tout correspond. */
export function matchesSearch(summary: EventSummary, query: string): boolean {
  const wanted = normalizeSearch(query);
  if (!wanted) return true;
  const { name, city } = summary.event;
  return normalizeSearch(`${name} ${city}`).includes(wanted);
}

const PERIOD_ORDER: Record<EventPeriod, number> = { ongoing: 0, upcoming: 1, past: 2 };

/**
 * L'ordre d'affichage : en cours, puis à venir (le plus proche d'abord), puis passés (le plus récent
 * d'abord).
 */
export function sortEvents(events: readonly EventSummary[], today: string): EventSummary[] {
  return [...events].sort((a, b) => {
    const periodA = eventPeriod(a.event.date, today);
    const periodB = eventPeriod(b.event.date, today);
    if (periodA !== periodB) return PERIOD_ORDER[periodA] - PERIOD_ORDER[periodB];
    const gap = daysBetween(a.event.date, b.event.date);
    // `daysBetween(a, b)` > 0 quand b est après a.
    return periodA === 'past' ? gap : -gap;
  });
}

export interface EventListView {
  /** Les événements du filtre choisi, triés. */
  events: EventSummary[];
  /** Le nombre d'événements de chaque filtre, recherche comprise. */
  counts: Record<EventFilter, number>;
}

/** Ce qu'affiche la page : la recherche d'abord (elle compte dans les puces), puis le filtre, puis le tri. */
export function eventListView(
  events: readonly EventSummary[],
  { filter, query, today }: { filter: EventFilter; query: string; today: string },
): EventListView {
  const found = events.filter((summary) => matchesSearch(summary, query));
  const counts: Record<EventFilter, number> = {
    tous: found.length,
    'a-venir': 0,
    'en-cours': 0,
    passes: 0,
  };
  for (const filterId of EVENT_FILTERS) {
    if (filterId === 'tous') continue;
    counts[filterId] = found.filter(
      (summary) => eventPeriod(summary.event.date, today) === FILTER_PERIODS[filterId],
    ).length;
  }
  const shown =
    filter === 'tous'
      ? found
      : found.filter(
          (summary) => eventPeriod(summary.event.date, today) === FILTER_PERIODS[filter],
        );
  return { events: sortEvents(shown, today), counts };
}

/** Le budget d'une carte. */
export type CardBudget =
  /** La barre : `progress` (orange), `full` (vert, 100 %), `over` (rouge, « Dépassé »). */
  | {
      kind: 'bar';
      total: number;
      committed: number;
      percent: number;
      tone: 'progress' | 'full' | 'over';
    }
  /** Événement passé : « Budget final : X € ». */
  | { kind: 'final'; committed: number }
  /** Pas de budget, événement pas encore passé : « Ajouter un budget ». */
  | { kind: 'add' }
  /** Rien (événement passé sans montant engagé). */
  | { kind: 'none' };

/** Ce que montre la carte côté budget. Le pourcentage vient de `budgetPercent`, comme sur le détail. */
export function cardBudget(summary: EventSummary, today: string): CardBudget {
  const { total, committed } = summary.budget;
  if (eventPeriod(summary.event.date, today) === 'past') {
    return committed > 0 ? { kind: 'final', committed } : { kind: 'none' };
  }
  if (total === null) return { kind: 'add' };
  const percent = budgetPercent(total, committed);
  const tone = committed > total ? 'over' : percent >= 100 ? 'full' : 'progress';
  return { kind: 'bar', total, committed, percent, tone };
}
