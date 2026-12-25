import type { MockDb } from '../db';
import { adminHandlers } from './admin';
import { authHandlers } from './auth';
import { bookingHandlers } from './bookings';
import { catalogueHandlers } from './catalogue';
import { eventHandlers } from './events';
import { eventChecklistHandlers } from './eventChecklist';
import { eventFinancesHandlers } from './eventFinances';
import { eventGuestHandlers } from './eventGuests';
import { eventNeedHandlers } from './eventNeeds';
import { favoriteHandlers } from './favorites';
import { pushDeviceHandlers } from './pushDevices';
import { googleHandlers } from './google';
import { messagingHandlers } from './messaging';
import { myProviderHandlers } from './myProvider';
import { providerHandlers } from './providers';
import { quoteRequestHandlers } from './quoteRequests';
import { quoteHandlers } from './quotes';
import { reviewHandlers } from './reviews';

export * from './http';
export { FEATURED_PROVIDERS_COUNT } from './catalogue';
export { DEMO_GOOGLE_CODE, DEMO_GOOGLE_EMAIL } from './google';
export { DEMO_COMMUNES, filterDemoCommunes, geoHandlers } from './geo';

/**
 * Tous les « faux serveurs » MSW, branchés sur une base mockée.
 * Les mêmes handlers servent dans le navigateur (dev), dans les tests Vitest
 * (Node) et plus tard dans l'app mobile.
 *
 * Un fichier par ressource ; chaque lot ajoute les siens.
 */
export function createHandlers(db: MockDb) {
  // L'ordre compte : catalogue (« /providers/featured ») avant providers (« /providers/:slug »).
  return [
    ...authHandlers(db),
    ...catalogueHandlers(db),
    ...providerHandlers(db),
    ...quoteRequestHandlers(db),
    ...messagingHandlers(db),
    ...quoteHandlers(db),
    ...bookingHandlers(db),
    ...reviewHandlers(db),
    ...myProviderHandlers(db),
    ...adminHandlers(db),
    ...eventHandlers(db),
    ...eventChecklistHandlers(db),
    ...eventFinancesHandlers(db),
    ...eventGuestHandlers(db),
    ...eventNeedHandlers(db),
    ...favoriteHandlers(db),
    ...pushDeviceHandlers(db),
    ...googleHandlers(db),
  ];
}
