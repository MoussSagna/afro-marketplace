import { setupMockHarness } from './mockHarness';
import { requestsContract } from './requests.contract';

// Les scénarios « demandes et messagerie » joués contre le faux serveur (MSW).
requestsContract(setupMockHarness());
