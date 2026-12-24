import { communeListSchema } from '../schemas/geo';
import type { Commune, Location } from '../types';

/**
 * L'API Géo de l'État : gratuite, sans clé, faite pour l'autocomplétion des communes.
 * Doc : https://geo.api.gouv.fr/decoupage-administratif/communes
 *
 * Ce n'est PAS notre back-end : elle est appelée de la même façon en mode mock et en mode
 * Supabase. C'est pourquoi elle a son propre petit client, à côté de l'ApiClient.
 * Dans les tests (et Playwright), MSW la remplace par `geoHandlers` (mocks/handlers/geo.ts).
 */
export const GEO_API_URL = 'https://geo.api.gouv.fr';

/** On ne lance pas de recherche avant 2 lettres : trop de résultats, peu utiles. */
export const COMMUNE_SEARCH_MIN_LENGTH = 2;

export interface SearchCommunesOptions {
  limit?: number;
  signal?: AbortSignal;
  /** Remplaçable dans les tests ; `fetch` du navigateur par défaut. */
  fetchFn?: typeof fetch;
}

/** Les communes dont le nom ressemble à `text`, les plus peuplées d'abord. */
export async function searchCommunes(
  text: string,
  { limit = 8, signal, fetchFn = fetch }: SearchCommunesOptions = {},
): Promise<Commune[]> {
  const query = text.trim();
  if (query.length < COMMUNE_SEARCH_MIN_LENGTH) return [];
  const params = new URLSearchParams({
    nom: query,
    fields: 'nom,code,codesPostaux,codeDepartement,departement',
    boost: 'population',
    limit: String(limit),
  });
  const response = await fetchFn(`${GEO_API_URL}/communes?${params}`, { signal });
  if (!response.ok) throw new Error(`API Géo : erreur ${response.status}`);
  return communeListSchema.parse(await response.json());
}

/** « Saint-Denis (93) » : le nom et le département, pour distinguer les homonymes. */
export function communeLabel(commune: Commune) {
  const department = commune.codeDepartement ?? commune.departement?.code;
  return department ? `${commune.nom} (${department})` : commune.nom;
}

/** « Seine-Saint-Denis (93) » : de quoi distinguer les deux Saint-Denis dans une liste. */
export function communeDepartment(commune: Commune) {
  if (commune.departement) return `${commune.departement.nom} (${commune.departement.code})`;
  return commune.codeDepartement ?? '';
}

/** Le seul code postal de la commune, ou `undefined` s'il y en a plusieurs (à l'utilisateur de choisir). */
export function singlePostalCode(commune: Commune) {
  return commune.codesPostaux.length === 1 ? commune.codesPostaux[0] : undefined;
}

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-'’]/g, ' ')
    .trim();

/** Les départements d'Île-de-France, où Wenzee se lance : ils passent devant en cas d'homonymes. */
const ILE_DE_FRANCE = new Set(['75', '77', '78', '91', '92', '93', '94', '95']);

/**
 * Le centre d'une ville (« Paris » → { lat: 48.85, lng: 2.35 }), pour la zone de déplacement de la
 * recherche. On garde la commune dont le nom est exactement celui cherché ; entre homonymes, celle
 * d'Île-de-France (« Saint-Denis » → celle du 93, pas de La Réunion), sinon la plus peuplée.
 * Aucun nom exact : la première proposée. `undefined` : introuvable.
 */
export async function findCityCenter(
  city: string,
  { signal, fetchFn = fetch }: Omit<SearchCommunesOptions, 'limit'> = {},
): Promise<Location | undefined> {
  const query = city.trim();
  if (query.length < COMMUNE_SEARCH_MIN_LENGTH) return undefined;
  const params = new URLSearchParams({
    nom: query,
    fields: 'nom,codeDepartement,centre',
    boost: 'population',
    limit: '5',
  });
  const response = await fetchFn(`${GEO_API_URL}/communes?${params}`, { signal });
  if (!response.ok) throw new Error(`API Géo : erreur ${response.status}`);
  const communes = communeListSchema.parse(await response.json());
  const exact = communes.filter((c) => plain(c.nom) === plain(query));
  const commune =
    exact.find((c) => ILE_DE_FRANCE.has(c.codeDepartement ?? '')) ?? exact[0] ?? communes[0];
  const centre = commune?.centre?.coordinates;
  return centre && { lat: centre[1], lng: centre[0] };
}
