import { reviewsContract } from '../contract/reviews.contract';
import { setupSupabaseHarness } from './supabaseHarness';

// Les scénarios « avis et signalements » joués contre Supabase local.
reviewsContract(setupSupabaseHarness());
