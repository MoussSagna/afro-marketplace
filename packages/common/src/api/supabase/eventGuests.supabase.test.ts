import { eventGuestsContract } from '../contract/eventGuests.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « invités d'un événement » joués contre Supabase local.
eventGuestsContract(setupSupabaseHarness());
