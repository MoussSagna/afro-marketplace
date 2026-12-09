import { describe, expect, it } from 'vitest';
import { canAccessAdminArea, canAccessClientArea, canAccessProArea } from './accountType';

describe('comptes séparés client / prestataire (V2-1a)', () => {
  it('un compte client : espace client seulement', () => {
    const client = { accountType: 'client' as const };
    expect(canAccessClientArea(client)).toBe(true);
    expect(canAccessProArea(client)).toBe(false);
  });

  it('un compte prestataire : espace pro seulement', () => {
    const provider = { accountType: 'provider' as const };
    expect(canAccessClientArea(provider)).toBe(false);
    expect(canAccessProArea(provider)).toBe(true);
  });

  it('le back-office : comptes admin seulement, quel que soit le type', () => {
    expect(canAccessAdminArea({ isAdmin: true })).toBe(true);
    expect(canAccessAdminArea({ isAdmin: false })).toBe(false);
  });
});
