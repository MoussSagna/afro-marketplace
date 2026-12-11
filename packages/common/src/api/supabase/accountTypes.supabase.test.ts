import { accountTypesContract } from '../contract/accountTypes.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « comptes séparés client / prestataire » (V2-1a) joués contre Supabase local.
accountTypesContract(setupSupabaseHarness());
