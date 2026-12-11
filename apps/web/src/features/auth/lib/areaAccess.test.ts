import { describe, expect, it } from 'vitest';
import {
  accountUrlFor,
  areaRedirect,
  clientSideRedirect,
  homeFor,
  visitorOnlyRedirect,
} from './areaAccess';

const client = { accountType: 'client', isAdmin: false } as const;
const provider = { accountType: 'provider', isAdmin: false } as const;
const admin = { accountType: 'client', isAdmin: true } as const;

describe('accès par type de compte (V2-1a)', () => {
  it('un prestataire est renvoyé de l’espace client vers son tableau de bord', () => {
    expect(areaRedirect('client', provider)).toBe('/pro');
    expect(areaRedirect('provider', provider)).toBeNull();
  });

  it('un client est renvoyé de l’espace pro vers son espace client', () => {
    expect(areaRedirect('provider', client)).toBe('/espace/demandes');
    expect(areaRedirect('client', client)).toBeNull();
    // L'admin est un compte client : même règle.
    expect(areaRedirect('provider', admin)).toBe('/espace/demandes');
  });

  it('pages publiques du côté client : visiteurs et clients oui, prestataires non', () => {
    expect(clientSideRedirect(null)).toBeNull();
    expect(clientSideRedirect(client)).toBeNull();
    expect(clientSideRedirect(provider)).toBe('/pro');
  });

  it('« Devenir prestataire » : visiteurs seulement', () => {
    expect(visitorOnlyRedirect(null)).toBeNull();
    expect(visitorOnlyRedirect(client)).toBe('/espace/demandes');
    expect(visitorOnlyRedirect(provider)).toBe('/pro');
  });

  it('l’accueil et « Mon compte » de chaque type de compte', () => {
    expect(homeFor(provider)).toBe('/pro');
    expect(homeFor(client)).toBe('/espace/demandes');
    expect(accountUrlFor(provider)).toBe('/pro/compte');
    expect(accountUrlFor(client)).toBe('/espace/compte');
  });
});
