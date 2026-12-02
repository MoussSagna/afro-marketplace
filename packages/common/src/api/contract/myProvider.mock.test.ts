import { setupMockHarness } from './mockHarness';
import { myProviderContract } from './myProvider.contract';

// Les scénarios « espace prestataire » joués contre le faux serveur (MSW).
myProviderContract(setupMockHarness());
