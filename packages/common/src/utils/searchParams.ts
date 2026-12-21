import type { EventType, Location, ProviderSearchFilters, ProviderSort } from '../types';

/*
 * Les filtres de recherche vivent dans l'ADRESSE de la page :
 *   /recherche?categorie=traiteur-boissons&sous-categories=traiteurs,patisserie&langues=wolof
 *     &ville=Paris&deplacement=48.8566,2.3522&origines=senegal,mali&date=2027-06-12&budget-min=500&budget=2000
 * Avantages : on peut partager le lien, le bouton « retour » du navigateur
 * fonctionne, et un rechargement garde les filtres.
 *
 * Les noms sont en français (ce sont des adresses visibles), les montants en euros.
 * Ces deux fonctions traduisent dans les deux sens, et ignorent les valeurs invalides.
 * Partagées par le site (?categorie=… dans la barre d'adresse) et l'app (paramètres d'Expo Router).
 */

const SORT_TO_PARAM: Record<ProviderSort, string> = {
  relevance: 'pertinence',
  rating: 'note',
  price_asc: 'prix-croissant',
  price_desc: 'prix-decroissant',
};
const PARAM_TO_SORT = Object.fromEntries(
  Object.entries(SORT_TO_PARAM).map(([sort, param]) => [param, sort as ProviderSort]),
) as Record<string, ProviderSort>;

/** Types d'événements dans l'adresse : des mots français (« mariage »), pas les codes. */
const EVENT_TYPE_TO_PARAM: Record<EventType, string> = {
  wedding: 'mariage',
  birthday: 'anniversaire',
  baptism: 'bapteme',
  corporate: 'entreprise',
  funeral: 'funerailles',
  other: 'autre',
};
const PARAM_TO_EVENT_TYPE = Object.fromEntries(
  Object.entries(EVENT_TYPE_TO_PARAM).map(([type, param]) => [param, type as EventType]),
) as Record<string, EventType>;

function positiveNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
}

/** « 48.8566,2.3522 » → { lat, lng } ; tout le reste → `undefined`. */
function pointFromParam(value: string | undefined): Location | undefined {
  const parts = value?.split(',').map((part) => (part.trim() === '' ? NaN : Number(part)));
  if (parts?.length !== 2) return undefined;
  const [lat, lng] = parts as [number, number];
  const valid =
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  return valid ? { lat, lng } : undefined;
}

function eventTypesFromParam(values: string[] | undefined): EventType[] | undefined {
  const types = values?.flatMap((value) => PARAM_TO_EVENT_TYPE[value] ?? []);
  return types?.length ? [...new Set(types)] : undefined;
}

export function filtersFromParams(params: URLSearchParams): ProviderSearchFilters {
  const text = (key: string) => params.get(key)?.trim() || undefined;
  const budgetEuros = positiveNumber(params.get('budget'));
  const budgetMinEuros = positiveNumber(params.get('budget-min'));
  const guests = positiveNumber(params.get('invites'));
  const rating = positiveNumber(params.get('note'));
  const page = positiveNumber(params.get('page'));
  const date = text('date');
  const travelTo = pointFromParam(text('deplacement'));
  const list = (key: string) => {
    const values = text(key)
      ?.split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    return values?.length ? values : undefined;
  };

  return {
    q: text('q'),
    category: text('categorie'),
    subcategories: list('sous-categories'),
    languages: list('langues'),
    eventTypes: eventTypesFromParam(list('types-evenement')),
    origins: list('origines'),
    city: text('ville'),
    travelTo,
    date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined,
    budgetMin: budgetMinEuros === undefined ? undefined : Math.round(budgetMinEuros) * 100,
    budgetMax: budgetEuros === undefined ? undefined : Math.round(budgetEuros) * 100,
    guests: guests === undefined ? undefined : Math.round(guests),
    minRating: rating === undefined ? undefined : Math.min(rating, 5),
    verifiedOnly: params.get('verifie') === '1' || undefined,
    sort: PARAM_TO_SORT[params.get('tri') ?? ''],
    page: page === undefined ? undefined : Math.round(page),
  };
}

export function paramsFromFilters(filters: ProviderSearchFilters): URLSearchParams {
  const params = new URLSearchParams();
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== '') params.set(key, String(value));
  };
  set('q', filters.q);
  set('categorie', filters.category);
  set('sous-categories', filters.subcategories?.join(','));
  set('langues', filters.languages?.join(','));
  set('types-evenement', filters.eventTypes?.map((type) => EVENT_TYPE_TO_PARAM[type]).join(','));
  set('origines', filters.origins?.join(','));
  set('ville', filters.city);
  // « 48.8566,2.3522 » : 4 décimales suffisent (une dizaine de mètres).
  set(
    'deplacement',
    filters.travelTo &&
      `${Number(filters.travelTo.lat.toFixed(4))},${Number(filters.travelTo.lng.toFixed(4))}`,
  );
  set('date', filters.date);
  set(
    'budget-min',
    filters.budgetMin === undefined ? undefined : Math.round(filters.budgetMin / 100),
  );
  set('budget', filters.budgetMax === undefined ? undefined : Math.round(filters.budgetMax / 100));
  set('invites', filters.guests);
  set('note', filters.minRating);
  if (filters.verifiedOnly) params.set('verifie', '1');
  if (filters.sort && filters.sort !== 'relevance') params.set('tri', SORT_TO_PARAM[filters.sort]);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  return params;
}

/** Le nombre de filtres actifs (pour le bouton « Filtres (3) » sur téléphone). */
export function countActiveFilters(filters: ProviderSearchFilters): number {
  return [
    filters.q,
    filters.subcategories?.length,
    filters.languages?.length,
    filters.eventTypes?.length,
    filters.origins?.length,
    filters.city,
    filters.travelTo,
    filters.date,
    // Le budget compte pour UN filtre, avec une ou deux bornes.
    filters.budgetMin || filters.budgetMax,
    filters.guests,
    filters.minRating,
    filters.verifiedOnly,
  ].filter(Boolean).length;
}
