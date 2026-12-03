import { setupMockHarness } from './mockHarness';
import { myAccountContract } from './myAccount.contract';

// Les scénarios « mon compte » (photo, suppression RGPD) joués contre le faux serveur (MSW).
myAccountContract(setupMockHarness());
