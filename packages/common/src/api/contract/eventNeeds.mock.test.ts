import { eventNeedsContract } from './eventNeeds.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « publier un besoin » joués contre le faux serveur (MSW).
eventNeedsContract(setupMockHarness());
