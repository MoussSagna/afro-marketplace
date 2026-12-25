import { eventFinancesContract } from './eventFinances.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios du budget détaillé joués contre le faux serveur (MSW).
eventFinancesContract(setupMockHarness());
