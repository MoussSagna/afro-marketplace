import { eventFinancesContract } from '../contract/eventFinances.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios du budget détaillé joués contre Supabase local.
eventFinancesContract(setupSupabaseHarness());
