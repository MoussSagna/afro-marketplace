import { eventsContract } from './events.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « planificateur d'événements » joués contre le faux serveur (MSW).
eventsContract(setupMockHarness());
