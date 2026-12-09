import { describe, expect, it } from 'vitest';
import { defaultSpaceFor } from './session';

describe('defaultSpaceFor', () => {
  it('envoie l’admin dans l’administration', () => {
    expect(defaultSpaceFor({ accountType: 'client', isAdmin: true })).toBe('admin');
  });

  it('envoie un prestataire dans son espace pro', () => {
    expect(defaultSpaceFor({ accountType: 'provider', isAdmin: false })).toBe('provider');
  });

  it('envoie un client dans son espace client', () => {
    expect(defaultSpaceFor({ accountType: 'client', isAdmin: false })).toBe('client');
  });
});
