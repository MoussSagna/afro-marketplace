import { describe, expect, it } from 'vitest';
import { computeEventProviderStatus } from '../../rules';
import type { QuoteRequestStatus } from '../../types';
import { eventsContract } from '../contract/events.contract';
import { setupSupabaseHarness, supabaseAdminForTests } from './supabaseHarness';

// Les scénarios « planificateur d'événements » joués contre Supabase local.
eventsContract(setupSupabaseHarness());

describe('statut d’un prestataire : event_provider_status comme computeEventProviderStatus', () => {
  const statuses: (QuoteRequestStatus | undefined)[] = [
    undefined,
    'pending',
    'quoted',
    'accepted',
    'declined',
    'expired',
    'cancelled',
  ];
  const cases = statuses.flatMap((status) => [true, false].map((r) => [status, r] as const));

  it.each(cases)('demande %s, retenu : %s', async (quoteRequestStatus, retained) => {
    const { data, error } = await supabaseAdminForTests().rpc('event_provider_status', {
      p_retained: retained,
      p_request_status: quoteRequestStatus ?? null,
    });
    expect(error).toBeNull();
    expect(data).toBe(computeEventProviderStatus({ retained, quoteRequestStatus }));
  });
});
