import { myProviderContract } from '../contract/myProvider.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « espace prestataire » joués contre Supabase local (photos dans Storage).
myProviderContract(setupSupabaseHarness());
