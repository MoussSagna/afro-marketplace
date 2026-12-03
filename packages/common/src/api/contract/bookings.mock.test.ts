import { bookingsContract } from './bookings.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « devis et réservations » joués contre le faux serveur (MSW).
bookingsContract(setupMockHarness());
