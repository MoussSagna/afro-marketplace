import { setupMockHarness } from './mockHarness';
import { reviewsContract } from './reviews.contract';

// Les scénarios « avis et signalements » joués contre le faux serveur (MSW).
reviewsContract(setupMockHarness());
