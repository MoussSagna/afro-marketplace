import type { EventType } from '@afro/common';

/** Une photo d'ambiance par type d'événement (tableau de bord et détail d'une demande de l'espace pro). */
const EVENT_PHOTOS: Partial<Record<EventType, string>> = {
  wedding: '/images/hero/mariage-900.webp',
  birthday: '/images/hero/celebration-900.webp',
  corporate: '/images/hero/soiree.webp',
  baptism: '/images/hero/celebration.webp',
};

/** La photo d'un type d'événement ; `fallback` pour un type sans photo (sinon rien). */
export function eventPhoto(type: EventType, fallback?: string): string | undefined {
  return EVENT_PHOTOS[type] ?? fallback;
}
