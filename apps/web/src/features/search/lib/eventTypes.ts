import { EVENT_TYPE_LABELS, FILTER_EVENT_TYPES, type EventType } from '@afro/common';

/** Les types d'événements du filtre de recherche (la liste vient de `@afro/common`). */
export const EVENT_TYPE_FILTER_OPTIONS = FILTER_EVENT_TYPES.map((type) => ({
  type,
  name: EVENT_TYPE_LABELS[type],
}));

/** Le nom d'un type d'événement (« Mariage »). */
export function eventTypeName(type: EventType): string {
  return EVENT_TYPE_LABELS[type];
}
