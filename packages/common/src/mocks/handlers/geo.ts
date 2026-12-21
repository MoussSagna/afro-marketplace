import { delay, http, HttpResponse } from 'msw';
import { GEO_API_URL } from '../../api/geoClient';

/**
 * Un petit extrait des communes françaises, pour remplacer l'API Géo dans les tests et Playwright
 * (réponses identiques à chaque fois, pas de réseau). Population arrondie : elle sert à trier,
 * comme `boost=population` dans la vraie API. Le centre (`fields=centre`) sert à la zone de déplacement.
 */
export const DEMO_COMMUNES = [
  {
    nom: 'Paris',
    code: '75056',
    centre: { type: 'Point' as const, coordinates: [2.3488, 48.8534] as [number, number] },
    codesPostaux: ['75001', '75011', '75018', '75020'],
    codeDepartement: '75',
    departement: { code: '75', nom: 'Paris' },
    population: 2_100_000,
  },
  {
    nom: 'Marseille',
    code: '13055',
    centre: { type: 'Point' as const, coordinates: [5.3806, 43.2803] as [number, number] },
    codesPostaux: ['13001', '13008'],
    codeDepartement: '13',
    departement: { code: '13', nom: 'Bouches-du-Rhône' },
    population: 870_000,
  },
  {
    nom: 'Lyon',
    code: '69123',
    centre: { type: 'Point' as const, coordinates: [4.8351, 45.758] as [number, number] },
    codesPostaux: ['69001', '69007'],
    codeDepartement: '69',
    departement: { code: '69', nom: 'Rhône' },
    population: 520_000,
  },
  {
    nom: 'Toulouse',
    code: '31555',
    centre: { type: 'Point' as const, coordinates: [1.4328, 43.6007] as [number, number] },
    codesPostaux: ['31000', '31500'],
    codeDepartement: '31',
    departement: { code: '31', nom: 'Haute-Garonne' },
    population: 500_000,
  },
  {
    nom: 'Nantes',
    code: '44109',
    centre: { type: 'Point' as const, coordinates: [-1.5541, 47.2172] as [number, number] },
    codesPostaux: ['44000', '44300'],
    codeDepartement: '44',
    departement: { code: '44', nom: 'Loire-Atlantique' },
    population: 320_000,
  },
  {
    nom: 'Bordeaux',
    code: '33063',
    centre: { type: 'Point' as const, coordinates: [-0.5874, 44.8572] as [number, number] },
    codesPostaux: ['33000', '33800'],
    codeDepartement: '33',
    departement: { code: '33', nom: 'Gironde' },
    population: 260_000,
  },
  {
    nom: 'Lille',
    code: '59350',
    centre: { type: 'Point' as const, coordinates: [3.0471, 50.6311] as [number, number] },
    codesPostaux: ['59000', '59800'],
    codeDepartement: '59',
    departement: { code: '59', nom: 'Nord' },
    population: 235_000,
  },
  {
    nom: 'Saint-Denis',
    code: '97411',
    centre: { type: 'Point' as const, coordinates: [55.4481, -20.8789] as [number, number] },
    codesPostaux: ['97400', '97490'],
    codeDepartement: '974',
    departement: { code: '974', nom: 'La Réunion' },
    population: 150_000,
  },
  {
    nom: 'Saint-Denis',
    code: '93066',
    centre: { type: 'Point' as const, coordinates: [2.3574, 48.9362] as [number, number] },
    codesPostaux: ['93200', '93210'],
    codeDepartement: '93',
    departement: { code: '93', nom: 'Seine-Saint-Denis' },
    population: 113_000,
  },
  {
    nom: 'Argenteuil',
    code: '95018',
    centre: { type: 'Point' as const, coordinates: [2.2468, 48.9479] as [number, number] },
    codesPostaux: ['95100'],
    codeDepartement: '95',
    departement: { code: '95', nom: "Val-d'Oise" },
    population: 111_000,
  },
  {
    nom: 'Montreuil',
    code: '93048',
    centre: { type: 'Point' as const, coordinates: [2.4485, 48.8638] as [number, number] },
    codesPostaux: ['93100'],
    codeDepartement: '93',
    departement: { code: '93', nom: 'Seine-Saint-Denis' },
    population: 111_000,
  },
  {
    nom: 'Nanterre',
    code: '92050',
    centre: { type: 'Point' as const, coordinates: [2.1955, 48.8924] as [number, number] },
    codesPostaux: ['92000'],
    codeDepartement: '92',
    departement: { code: '92', nom: 'Hauts-de-Seine' },
    population: 96_000,
  },
  {
    nom: 'Créteil',
    code: '94028',
    centre: { type: 'Point' as const, coordinates: [2.4556, 48.7904] as [number, number] },
    codesPostaux: ['94000'],
    codeDepartement: '94',
    departement: { code: '94', nom: 'Val-de-Marne' },
    population: 92_000,
  },
  {
    nom: 'Versailles',
    code: '78646',
    centre: { type: 'Point' as const, coordinates: [2.1204, 48.8039] as [number, number] },
    codesPostaux: ['78000'],
    codeDepartement: '78',
    departement: { code: '78', nom: 'Yvelines' },
    population: 84_000,
  },
  {
    nom: 'Évry-Courcouronnes',
    code: '91228',
    centre: { type: 'Point' as const, coordinates: [2.4401, 48.6295] as [number, number] },
    codesPostaux: ['91000', '91080'],
    codeDepartement: '91',
    departement: { code: '91', nom: 'Essonne' },
    population: 67_000,
  },
  {
    nom: 'Cergy',
    code: '95127',
    centre: { type: 'Point' as const, coordinates: [2.0761, 49.0364] as [number, number] },
    codesPostaux: ['95000', '95800'],
    codeDepartement: '95',
    departement: { code: '95', nom: "Val-d'Oise" },
    population: 66_000,
  },
  {
    nom: 'Sarcelles',
    code: '95585',
    centre: { type: 'Point' as const, coordinates: [2.3801, 48.9973] as [number, number] },
    codesPostaux: ['95200'],
    codeDepartement: '95',
    departement: { code: '95', nom: "Val-d'Oise" },
    population: 58_000,
  },
  {
    nom: 'Bobigny',
    code: '93008',
    centre: { type: 'Point' as const, coordinates: [2.4397, 48.9077] as [number, number] },
    codesPostaux: ['93000'],
    codeDepartement: '93',
    departement: { code: '93', nom: 'Seine-Saint-Denis' },
    population: 54_000,
  },
  {
    nom: 'Massy',
    code: '91377',
    centre: { type: 'Point' as const, coordinates: [2.2738, 48.7309] as [number, number] },
    codesPostaux: ['91300'],
    codeDepartement: '91',
    departement: { code: '91', nom: 'Essonne' },
    population: 51_000,
  },
  {
    nom: 'Montreuil',
    code: '62588',
    centre: { type: 'Point' as const, coordinates: [1.7631, 50.4643] as [number, number] },
    codesPostaux: ['62170'],
    codeDepartement: '62',
    departement: { code: '62', nom: 'Pas-de-Calais' },
    population: 2_000,
  },
];

const plain = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-'’]/g, ' ');

/** Même idée que l'API : le nom commence par le texte, ou l'un de ses mots commence par lui. */
export function filterDemoCommunes(text: string, limit: number) {
  const query = plain(text.trim());
  if (!query) return [];
  return DEMO_COMMUNES.filter((commune) => {
    const name = plain(commune.nom);
    return name.startsWith(query) || name.split(' ').some((word) => word.startsWith(query));
  })
    .sort((a, b) => b.population - a.population)
    .slice(0, limit);
}

/** Le « faux » geo.api.gouv.fr. À brancher en plus de `handlers` (tests, Playwright). */
export const geoHandlers = [
  http.get(`${GEO_API_URL}/communes`, async ({ request }) => {
    await delay(50);
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get('limit') ?? 10);
    return HttpResponse.json(filterDemoCommunes(url.searchParams.get('nom') ?? '', limit));
  }),
];
