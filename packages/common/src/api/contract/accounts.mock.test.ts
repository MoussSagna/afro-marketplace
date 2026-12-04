import { accountsContract } from './accounts.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « comptes » joués contre le faux serveur (MSW).
accountsContract(setupMockHarness());
