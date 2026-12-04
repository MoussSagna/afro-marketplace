import { describe, expect, it } from 'vitest';
import { buildSeed } from '../../mocks/seed/buildSeed';
import { seedUuid } from '../../mocks/seedSql';
import { canChangeProviderStatus } from '../../rules';
import { providerStatusSchema } from '../../schemas';
import { describeReportTarget } from '../../utils/adminViews';
import { adminContract } from '../contract/admin.contract';
import { createSupabase, createSupabaseApiClient } from './createSupabaseApiClient';
import { setupSupabaseHarness, supabaseAdminForTests } from './supabaseHarness';
import { supabaseTestEnv } from './testConfig';

// Les scénarios « administration » joués contre Supabase local.
adminContract(setupSupabaseHarness());

describe('can_change_provider_status comme canChangeProviderStatus', () => {
  const statuses = providerStatusSchema.options;
  const pairs = statuses.flatMap((from) => statuses.map((to) => [from, to] as const));

  it.each(pairs)('%s → %s', async (from, to) => {
    const { data, error } = await supabaseAdminForTests().rpc('can_change_provider_status', {
      p_from: from,
      p_to: to,
    });
    expect(error).toBeNull();
    expect(data).toBe(canChangeProviderStatus(from, to));
  });
});

describe('signalements de démo : mêmes libellés que le faux serveur', () => {
  it('chaque signalement du seed est décrit pareil', async () => {
    const seed = buildSeed(new Date());
    const api = createSupabaseApiClient(
      createSupabase(supabaseTestEnv(), { persistSession: false }),
    );
    await api.signInAsDemo(seedUuid('user-admin'));
    const reports = await api.listReports();
    for (const report of seed.reports) {
      const found = reports.find((r) => r.id === seedUuid(report.id));
      expect(found?.target.label).toBe(describeReportTarget(seed, report).label);
      expect(found?.status).toBe(report.status);
    }
  });
});
