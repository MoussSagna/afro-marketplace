import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { geoHandlers } from '../mocks';
import {
  communeLabel,
  findCityCenter,
  GEO_API_URL,
  searchCommunes,
  singlePostalCode,
  withCityLocation,
} from './geoClient';

const server = setupServer(...geoHandlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('searchCommunes (API Géo)', () => {
  it('trouve les communes par le début du nom, les plus peuplées d’abord', async () => {
    const communes = await searchCommunes('saint-d');
    expect(communes.map(communeLabel)).toEqual(['Saint-Denis (974)', 'Saint-Denis (93)']);
  });

  it('ignore les accents et trouve un mot au milieu du nom', async () => {
    const communes = await searchCommunes('courcouronnes');
    expect(communes[0]?.nom).toBe('Évry-Courcouronnes');
    expect((await searchCommunes('creteil'))[0]?.nom).toBe('Créteil');
  });

  it('n’appelle pas l’API avant 2 lettres', async () => {
    let calls = 0;
    server.use(
      http.get(`${GEO_API_URL}/communes`, () => {
        calls += 1;
        return HttpResponse.json([]);
      }),
    );
    expect(await searchCommunes(' p ')).toEqual([]);
    expect(calls).toBe(0);
  });

  it('envoie les bons paramètres (champs, tri par population, limite)', async () => {
    let url: URL | undefined;
    server.use(
      http.get(`${GEO_API_URL}/communes`, ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json([]);
      }),
    );
    await searchCommunes('Lyon', { limit: 5 });
    expect(url?.searchParams.get('nom')).toBe('Lyon');
    expect(url?.searchParams.get('boost')).toBe('population');
    expect(url?.searchParams.get('limit')).toBe('5');
    expect(url?.searchParams.get('fields')).toContain('codesPostaux');
  });

  it('signale une erreur du service', async () => {
    server.use(http.get(`${GEO_API_URL}/communes`, () => new HttpResponse(null, { status: 503 })));
    await expect(searchCommunes('Paris')).rejects.toThrow('503');
  });

  it('valide la réponse avec Zod', async () => {
    server.use(
      http.get(`${GEO_API_URL}/communes`, () => HttpResponse.json([{ nom: 'Sans code' }])),
    );
    await expect(searchCommunes('Sans')).rejects.toThrow();
  });
});

describe('findCityCenter (zone de déplacement)', () => {
  it('le centre de la ville, en { lat, lng }', async () => {
    expect(await findCityCenter('Paris')).toEqual({ lat: 48.8534, lng: 2.3488 });
    expect(await findCityCenter('creteil')).toEqual({ lat: 48.7904, lng: 2.4556 });
  });

  it('entre homonymes, celui d’Île-de-France', async () => {
    expect(await findCityCenter('Saint-Denis')).toEqual({ lat: 48.9362, lng: 2.3574 });
    expect(await findCityCenter('Montreuil')).toEqual({ lat: 48.8638, lng: 2.4485 });
  });

  it('le code postal départage les homonymes ; s’il ne va pas, le nom suffit', async () => {
    const reunion = { lat: -20.8789, lng: 55.4481 };
    expect(await findCityCenter('Saint-Denis', { postalCode: '97400' })).toEqual(reunion);
    expect(await findCityCenter('Paris', { postalCode: '99999' })).toEqual({
      lat: 48.8534,
      lng: 2.3488,
    });
  });

  it('introuvable ou trop court : undefined', async () => {
    expect(await findCityCenter('Atlantide')).toBeUndefined();
    expect(await findCityCenter('P')).toBeUndefined();
  });
});

describe('withCityLocation (profil prestataire)', () => {
  const input = { city: 'Créteil', postalCode: '94000', travelRadiusKm: 80 };

  it('ajoute la position de la ville', async () => {
    expect(await withCityLocation(input)).toEqual({
      ...input,
      location: { lat: 48.7904, lng: 2.4556 },
    });
  });

  it('pas de ville dans la saisie : aucun appel', async () => {
    server.use(http.get(`${GEO_API_URL}/communes`, () => new HttpResponse(null, { status: 503 })));
    expect(await withCityLocation({ maxBookingsPerDay: 2 })).toEqual({ maxBookingsPerDay: 2 });
  });

  it('API Géo en panne, trop lente, ou ville inconnue : le profil part quand même', async () => {
    expect(await withCityLocation({ city: 'Atlantide' })).toEqual({ city: 'Atlantide' });
    server.use(http.get(`${GEO_API_URL}/communes`, () => new HttpResponse(null, { status: 503 })));
    expect(await withCityLocation(input)).toEqual(input);
    server.use(http.get(`${GEO_API_URL}/communes`, () => new Promise<never>(() => {})));
    expect(await withCityLocation(input, { timeoutMs: 20 })).toEqual(input);
  });
});

describe('outils d’affichage', () => {
  const base = { nom: 'Bobigny', code: '93008', codesPostaux: ['93000'], codeDepartement: '93' };

  it('communeLabel ajoute le département', () => {
    expect(communeLabel(base)).toBe('Bobigny (93)');
    expect(communeLabel({ ...base, codeDepartement: undefined })).toBe('Bobigny');
  });

  it('singlePostalCode ne choisit pas à la place de l’utilisateur', () => {
    expect(singlePostalCode(base)).toBe('93000');
    expect(singlePostalCode({ ...base, codesPostaux: ['75001', '75011'] })).toBeUndefined();
  });
});
