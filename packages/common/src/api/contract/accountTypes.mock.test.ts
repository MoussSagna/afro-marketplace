import { accountTypesContract } from './accountTypes.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « comptes séparés client / prestataire » (V2-1a) joués contre le faux serveur (MSW).
accountTypesContract(setupMockHarness());
