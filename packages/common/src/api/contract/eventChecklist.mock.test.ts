import { eventChecklistContract } from './eventChecklist.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios de la checklist joués contre le faux serveur (MSW).
eventChecklistContract(setupMockHarness());
