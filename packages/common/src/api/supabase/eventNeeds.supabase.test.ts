import { eventNeedsContract } from '../contract/eventNeeds.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « publier un besoin » joués contre Supabase local.
eventNeedsContract(setupSupabaseHarness());
