import type { EventType } from '@afro/common';
import { EVENT_TYPE_PHOTOS } from '../events/eventDisplay';

/** La photo d'ambiance d'une demande (ses types ne sont pas tout à fait ceux des événements planifiés). */
export const REQUEST_PHOTOS: Record<EventType, number> = {
  wedding: EVENT_TYPE_PHOTOS.wedding,
  birthday: EVENT_TYPE_PHOTOS.birthday,
  baptism: EVENT_TYPE_PHOTOS.baptism,
  corporate: EVENT_TYPE_PHOTOS.conference,
  funeral: EVENT_TYPE_PHOTOS.other,
  other: EVENT_TYPE_PHOTOS.other,
};
