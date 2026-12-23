import { homeFor, landingFor } from './accountArea';

const client = { accountType: 'client' } as const;
const provider = { accountType: 'provider' } as const;

describe('Où arrive chaque compte (V2-1a)', () => {
  it('ouvre le tableau de bord pour un prestataire, la Recherche pour les autres', () => {
    expect(homeFor(provider)).toBe('/pro');
    expect(homeFor(client)).toBe('/');
    expect(homeFor(null)).toBe('/');
  });

  it('garde l’écran demandé seulement s’il est du bon côté', () => {
    expect(landingFor(client, '/demandes')).toBe('/demandes');
    expect(landingFor(client, '/pro/agenda')).toBe('/');
    expect(landingFor(provider, '/pro/agenda')).toBe('/pro/agenda');
    expect(landingFor(provider, '/demandes')).toBe('/pro');
    // « /prestataires/… » commence aussi par « /pr » : ce n'est pas l'espace pro.
    expect(landingFor(client, '/prestataires/saveurs-de-dakar')).toBe(
      '/prestataires/saveurs-de-dakar',
    );
    expect(landingFor(provider, '/prestataires/saveurs-de-dakar')).toBe('/pro');
  });
});
