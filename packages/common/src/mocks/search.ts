import { isProviderAvailable, isProviderPublic } from '../rules';
import type {
  PriceHistogram,
  ProviderProfile,
  ProviderSearchFilters,
  ProviderSearchResult,
} from '../types';
import { countPricesByBar } from '../utils/budgetRange';
import { travelsTo } from '../utils/distance';
import type { MockData } from './data';
import { toProviderCard } from './mappers';

export const DEFAULT_PAGE_SIZE = 12;

/** Minuscules et sans accents : « Côte d'Ivoire » → « cote d'ivoire ». */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * La recherche de prestataires (P2), telle que le serveur la fera.
 * Fonction pure : elle prend les données et les filtres, et renvoie une page de résultats.
 * Le vrai back-end fera la même chose en SQL (lot 10).
 */
type SearchData = Pick<
  MockData,
  'providers' | 'categories' | 'culturalOrigins' | 'offerings' | 'unavailabilities'
>;

export function searchProviders(
  data: SearchData,
  filters: ProviderSearchFilters,
): ProviderSearchResult {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const matching = matchingProviders(data, filters);

  const byRating = (a: ProviderProfile, b: ProviderProfile) =>
    b.ratingAverage - a.ratingAverage || b.ratingCount - a.ratingCount;
  // Les prestataires « sur devis » (sans prix) vont en fin de liste quand on trie par prix.
  const price = (p: ProviderProfile, missing: number) => p.priceFrom ?? missing;

  const compare = (a: ProviderProfile, b: ProviderProfile) => {
    switch (filters.sort) {
      case 'price_asc':
        return price(a, Infinity) - price(b, Infinity) || byRating(a, b);
      case 'price_desc':
        return price(b, -Infinity) - price(a, -Infinity) || byRating(a, b);
      case 'rating':
        return byRating(a, b);
      default:
        // « Pertinence » : la note, pondérée par le nombre d'avis (4,8 sur 30 avis > 5 sur 1 avis).
        return relevance(b) - relevance(a);
    }
  };
  // À égalité, l'ordre alphabétique départage : même ordre que la recherche SQL (Supabase).
  const sorted = matching.sort(
    (a, b) => compare(a, b) || a.displayName.localeCompare(b.displayName, 'fr'),
  );

  return {
    items: sorted.slice((page - 1) * pageSize, page * pageSize).map(toProviderCard),
    total: sorted.length,
    page,
    pageSize,
  };
}

/**
 * L'histogramme des prix « à partir de » au-dessus du curseur de budget : les prestataires qui
 * correspondent aux AUTRES filtres (le budget est ignoré), répartis en 20 tranches de 250 €.
 * Les prestataires « sur devis » (sans prix) n'y figurent pas.
 */
export function priceHistogram(data: SearchData, filters: ProviderSearchFilters): PriceHistogram {
  const matching = matchingProviders(data, {
    ...filters,
    budgetMin: undefined,
    budgetMax: undefined,
  });
  return countPricesByBar(
    matching.flatMap((p) => (p.priceFrom === undefined ? [] : [p.priceFrom])),
  );
}

/** Les prestataires publics qui correspondent aux filtres (sans tri ni pagination). */
function matchingProviders(data: SearchData, filters: ProviderSearchFilters): ProviderProfile[] {
  // Une catégorie principale (« Spectacle ») inclut ses sous-catégories (« Danse », « DJ »…).
  const category = filters.category
    ? data.categories.find((c) => c.slug === filters.category)
    : undefined;
  const categoryIds = category
    ? new Set([
        category.id,
        ...data.categories.filter((c) => c.parentId === category.id).map((c) => c.id),
      ])
    : undefined;

  // Plusieurs sous-catégories : le prestataire doit en avoir au moins une (toutes inconnues → aucun résultat).
  const subcategoryIds = filters.subcategories?.length
    ? new Set(
        data.categories.filter((c) => filters.subcategories!.includes(c.slug)).map((c) => c.id),
      )
    : undefined;
  const languages = filters.languages?.length ? new Set(filters.languages) : undefined;
  const eventTypes = filters.eventTypes?.length ? new Set(filters.eventTypes) : undefined;

  const originIds = filters.origins?.length
    ? new Set(
        data.culturalOrigins.filter((o) => filters.origins!.includes(o.slug)).map((o) => o.id),
      )
    : undefined;

  const onlyIds = filters.ids ? new Set(filters.ids) : undefined;
  const query = filters.q ? normalizeText(filters.q) : '';
  const city = filters.city ? normalizeText(filters.city) : '';

  const matches = (provider: ProviderProfile): boolean => {
    if (!isProviderPublic(provider)) return false;
    if (onlyIds && !onlyIds.has(provider.id)) return false;
    // Catégorie inconnue → aucun résultat (plutôt que tout montrer).
    if (filters.category && !categoryIds) return false;
    if (categoryIds && !provider.categoryIds.some((id) => categoryIds.has(id))) return false;
    if (subcategoryIds && !provider.categoryIds.some((id) => subcategoryIds.has(id))) return false;
    // Types d'événements : au moins un ; un profil qui n'a rien précisé reste (comme les « sur devis »).
    if (
      eventTypes &&
      provider.eventTypes.length > 0 &&
      !provider.eventTypes.some((type) => eventTypes.has(type))
    ) {
      return false;
    }
    if (languages && !provider.languages.some((language) => languages.has(language))) return false;
    if (originIds && !provider.culturalOriginIds.some((id) => originIds.has(id))) return false;
    if (
      query &&
      !normalizeText(`${provider.displayName} ${provider.city} ${provider.bio}`).includes(query)
    ) {
      return false;
    }
    // Ville et zone de déplacement : dans la ville cherchée, OU se déplace jusqu'au lieu.
    if (city || filters.travelTo) {
      const inCity = !!city && normalizeText(provider.city).includes(city);
      const travels = !!filters.travelTo && travelsTo(provider, filters.travelTo);
      if (!inCity && !travels) return false;
    }
    if (filters.verifiedOnly && !provider.isProVerified) return false;
    if (filters.minRating !== undefined && provider.ratingAverage < filters.minRating) return false;
    // Budget : on garde les prestataires « sur devis » (sans prix), on ne peut pas les exclure.
    if (provider.priceFrom !== undefined) {
      if (filters.budgetMin !== undefined && provider.priceFrom < filters.budgetMin) return false;
      if (filters.budgetMax !== undefined && provider.priceFrom > filters.budgetMax) return false;
    }
    if (filters.guests !== undefined) {
      const offerings = data.offerings.filter((o) => o.providerId === provider.id && o.isActive);
      const canHost = offerings.some(
        (o) => o.maxGuests === undefined || o.maxGuests >= filters.guests!,
      );
      if (!canHost) return false;
    }
    // Règle n° 3 : seulement les prestataires disponibles à la date choisie.
    if (filters.date) {
      const unavailabilities = data.unavailabilities.filter((u) => u.providerId === provider.id);
      if (!isProviderAvailable({ ...provider, unavailabilities }, filters.date)) return false;
    }
    return true;
  };

  return data.providers.filter(matches);
}

/**
 * Note « bayésienne » : on fait comme si chaque prestataire avait aussi 3 avis à 4/5.
 * Un nouveau venu avec un seul 5/5 ne passe donc pas devant un habitué très bien noté.
 */
function relevance(provider: ProviderProfile): number {
  const PRIOR_COUNT = 3;
  const PRIOR_RATING = 4;
  return (
    (provider.ratingAverage * provider.ratingCount + PRIOR_RATING * PRIOR_COUNT) /
    (provider.ratingCount + PRIOR_COUNT)
  );
}
