import { EVENT_TYPE_LABELS, eventTypeSchema, type EventType } from '@afro/common';

/** Les types d'événements du filtre de recherche (« Autre » ne filtre rien : il n'y est pas). */
export const EVENT_TYPE_FILTER_OPTIONS = eventTypeSchema.options
  .filter((type) => type !== 'other')
  .map((type) => ({ type, name: EVENT_TYPE_LABELS[type] }));

/** Le nom d'un type d'événement (« Mariage »). */
export function eventTypeName(type: EventType): string {
  return EVENT_TYPE_LABELS[type];
}
