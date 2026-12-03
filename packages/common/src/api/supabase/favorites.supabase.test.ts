import { favoritesContract } from '../contract/favorites.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « favoris » joués contre Supabase local.
favoritesContract(setupSupabaseHarness());
