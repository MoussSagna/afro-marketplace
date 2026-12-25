import { eventChecklistContract } from '../contract/eventChecklist.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios de la checklist joués contre Supabase local.
eventChecklistContract(setupSupabaseHarness());
