import { catalogueContract } from './catalogue.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « catalogue » joués contre le faux serveur (MSW).
catalogueContract(setupMockHarness());
