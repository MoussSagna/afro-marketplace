import { describe, expect, it } from 'vitest';
import { computeCancellationRefund } from '../../rules';
import type { CancellationPolicy, CancelledBy } from '../../types';
import { addDays } from '../../utils/dates';
import { formatPrice } from '../../utils/formatPrice';
import { bookingsContract } from '../contract/bookings.contract';
import { setupSupabaseHarness, supabaseAdminForTests } from './supabaseHarness';

// Les scénarios « devis et réservations » joués contre Supabase local.
bookingsContract(setupSupabaseHarness());

describe('montants affichés : format_price comme formatPrice (fr-FR)', () => {
  it.each([0, 5, 99, 1_250, 90_000, 105_015, 350_050, 1_234_500, 123_456_789])(
    '%i centimes',
    async (cents) => {
      const { data, error } = await supabaseAdminForTests().rpc('format_price', { p_cents: cents });
      expect(error).toBeNull();
      expect(data).toBe(formatPrice(cents));
    },
  );
});

describe('règle n° 9 : même remboursement que computeCancellationRefund', () => {
  const policies: CancellationPolicy[] = ['flexible', 'moderate', 'strict'];
  const who: CancelledBy[] = ['client', 'provider'];
  const days = [0, 1, 2, 6, 7, 13, 14, 29, 30, 59, 60, 120];
  const cases = policies.flatMap((policy) =>
    who.flatMap((cancelledBy) => days.map((d) => [policy, cancelledBy, d] as const)),
  );

  it.each(cases)('%s, annulé par %s, %i jours avant', async (policy, cancelledBy, d) => {
    const today = '2027-01-01';
    const expected = computeCancellationRefund({
      policy,
      amountPaid: 10_000,
      eventDate: addDays(today, d),
      cancelledOn: today,
      cancelledBy,
    });
    const { data, error } = await supabaseAdminForTests().rpc('cancellation_refund_percent', {
      p_policy: policy,
      p_days_before: d,
      p_cancelled_by: cancelledBy,
    });
    expect(error).toBeNull();
    expect(data).toBe(expected.refundPercent);
  });
});
