import { eventGuestsContract } from './eventGuests.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « invités d'un événement » joués contre le faux serveur (MSW).
eventGuestsContract(setupMockHarness());
