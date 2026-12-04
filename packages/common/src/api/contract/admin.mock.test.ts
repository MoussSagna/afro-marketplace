import { adminContract } from './admin.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « administration » joués contre le faux serveur (MSW).
adminContract(setupMockHarness());
