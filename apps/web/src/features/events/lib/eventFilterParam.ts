import { EVENT_FILTERS, type EventFilter } from '@afro/common';

/** Le paramètre d'adresse du filtre de « Mes événements » : `?filtre=a-venir|en-cours|passes`. */
export const EVENT_FILTER_PARAM = 'filtre';

/** Le filtre lu dans l'adresse ; une valeur inconnue (ou absente) revient à « Tous ». */
export function filterFromParam(value: string | null): EventFilter {
  return EVENT_FILTERS.includes(value as EventFilter) ? (value as EventFilter) : 'tous';
}
