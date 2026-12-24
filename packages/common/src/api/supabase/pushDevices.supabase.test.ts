import { pushDevicesContract } from '../contract/pushDevices.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « téléphones » joués contre Supabase local.
pushDevicesContract(setupSupabaseHarness());
