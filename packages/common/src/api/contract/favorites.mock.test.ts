import { favoritesContract } from './favorites.contract';
import { setupMockHarness } from './mockHarness';

// Les scénarios « favoris » joués contre le faux serveur (MSW).
favoritesContract(setupMockHarness());
