import { communeListSchema } from '../schemas/geo';
import type { Commune, Location, UpdateProviderProfileInput } from '../types';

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
 * `postalCode` : la commune qui a ce code postal passe devant (« Saint-Denis » 97400 → La Réunion).
 */
export async function findCityCenter(
  city: string,
  {
    signal,
    fetchFn = fetch,
    postalCode,
  }: Omit<SearchCommunesOptions, 'limit'> & { postalCode?: string } = {},
): Promise<Location | undefined> {
  const query = city.trim();
  if (query.length < COMMUNE_SEARCH_MIN_LENGTH) return undefined;
  const params = new URLSearchParams({
    nom: query,
    fields: 'nom,codeDepartement,codesPostaux,centre',
    boost: 'population',
    limit: '5',
    ...(postalCode && { codePostal: postalCode }),
  });
  const response = await fetchFn(`${GEO_API_URL}/communes?${params}`, { signal });
  if (!response.ok) throw new Error(`API Géo : erreur ${response.status}`);
  const communes = communeListSchema.parse(await response.json());
  const exact = communes.filter((c) => plain(c.nom) === plain(query));
  const byPostalCode =
    postalCode && [...exact, ...communes].find((c) => c.codesPostaux.includes(postalCode));
  // Code postal inconnu ou qui ne va pas avec la ville : on cherche par le nom seul.
  if (postalCode && !byPostalCode) return findCityCenter(city, { signal, fetchFn });
  const commune =
    (byPostalCode || exact.find((c) => ILE_DE_FRANCE.has(c.codeDepartement ?? ''))) ??
    exact[0] ??
    communes[0];
  const centre = commune?.centre?.coordinates;
  return centre && { lat: centre[1], lng: centre[0] };
}

/** Au-delà, on enregistre sans attendre l'API Géo : une position manquante vaut mieux qu'un blocage. */
const LOCATE_TIMEOUT_MS = 4000;

type LocateOptions = { fetchFn?: typeof fetch; timeoutMs?: number };

/**
 * Le centre d'une ville, au moment d'enregistrer un profil ou un besoin. API Géo en panne, trop lente
 * ou ville inconnue : `undefined`, jamais d'erreur (l'enregistrement se fait sans position).
 */
export async function locateCity(
  city: string,
  postalCode?: string,
  { fetchFn = fetch, timeoutMs = LOCATE_TIMEOUT_MS }: LocateOptions = {},
): Promise<Location | undefined> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await findCityCenter(city, { postalCode, signal: controller.signal, fetchFn });
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Le profil d'un prestataire, avec la position de sa ville : sans elle, son rayon de déplacement ne
 * sert à rien. Rien à faire si la ville n'est pas dans la saisie. Ville pas trouvée : le profil part
 * sans position (le serveur efface l'ancienne si la ville a changé).
 */
export async function withCityLocation(
  input: UpdateProviderProfileInput,
  options?: LocateOptions,
): Promise<UpdateProviderProfileInput> {
  if (!input.city || input.location) return input;
  const location = await locateCity(input.city, input.postalCode, options);
  return location ? { ...input, location } : input;
}
