import {
  BUDGET_RANGE_MAX,
  formatEventDate,
  formatPrice,
  type Category,
  type CulturalOrigin,
  type ProviderSearchFilters,
} from '@afro/common';
import { eventTypeName } from './eventTypes';
import { languageName } from './languages';
import { travelLabel } from './useTravelZone';

/** Une puce « filtre actif » au-dessus des résultats : son texte, et ce que fait sa ✕. */
interface ActiveFilter {
  key: string;
  label: string;
  remove: Partial<ProviderSearchFilters>;
}

/** « 4 étoiles et plus », « 4,5 et plus », « 5 étoiles ». */
export function ratingLabel(rating: number): string {
  if (rating >= 5) return '5 étoiles';
  if (Number.isInteger(rating)) return `${rating} étoile${rating > 1 ? 's' : ''} et plus`;
  return `${String(rating).replace('.', ',')} et plus`;
}

/** Le montant d'une poignée du curseur : « 500 € », et « 5 000 € et + » tout à droite. */
export function handleLabel(amount: number): string {
  return amount >= BUDGET_RANGE_MAX ? `${formatPrice(BUDGET_RANGE_MAX)} et +` : formatPrice(amount);
}

/** « 500 € – 2 000 € », « Dès 500 € », « Jusqu’à 2 000 € » (montants en centimes). */
export function budgetLabel(budgetMin?: number, budgetMax?: number): string | undefined {
  if (budgetMin !== undefined && budgetMax !== undefined) {
    return `${formatPrice(budgetMin)} – ${formatPrice(budgetMax)}`;
  }
  if (budgetMin !== undefined) return `Dès ${formatPrice(budgetMin)}`;
  if (budgetMax !== undefined) return `Jusqu’à ${formatPrice(budgetMax)}`;
  return undefined;
}

/**
 * Les filtres actifs, dans l'ordre de la recherche (quoi, où, quand, puis les filtres du panneau).
 * `lockedCategory` : sur une page catégorie, la catégorie est imposée, on ne propose pas de la retirer.
 */
export function activeFilters(
  filters: ProviderSearchFilters,
  {
    categories = [],
    origins = [],
    lockedCategory = false,
  }: { categories?: Category[]; origins?: CulturalOrigin[]; lockedCategory?: boolean } = {},
): ActiveFilter[] {
  const list: ActiveFilter[] = [];
  if (filters.q) list.push({ key: 'q', label: `« ${filters.q} »`, remove: { q: undefined } });
  if (filters.category && !lockedCategory) {
    const category = categories.find((c) => c.slug === filters.category);
    list.push({
      key: 'category',
      label: category?.name ?? filters.category,
      remove: { category: undefined },
    });
  }
  for (const slug of filters.subcategories ?? []) {
    const rest = filters.subcategories!.filter((s) => s !== slug);
    list.push({
      key: `subcategory-${slug}`,
      label: categories.find((c) => c.slug === slug)?.name ?? slug,
      remove: { subcategories: rest.length ? rest : undefined },
    });
  }
  for (const type of filters.eventTypes ?? []) {
    const rest = filters.eventTypes!.filter((t) => t !== type);
    list.push({
      key: `event-type-${type}`,
      label: eventTypeName(type),
      remove: { eventTypes: rest.length ? rest : undefined },
    });
  }
  if (filters.city) list.push({ key: 'city', label: filters.city, remove: { city: undefined } });
  if (filters.travelTo) {
    list.push({ key: 'travel', label: travelLabel(filters.city), remove: { travelTo: undefined } });
  }
  if (filters.date) {
    list.push({ key: 'date', label: formatEventDate(filters.date), remove: { date: undefined } });
  }
  const budget = budgetLabel(filters.budgetMin, filters.budgetMax);
  if (budget) {
    list.push({
      key: 'budget',
      label: budget,
      remove: { budgetMin: undefined, budgetMax: undefined },
    });
  }
  if (filters.guests) {
    list.push({
      key: 'guests',
      label: `${filters.guests} invité${filters.guests > 1 ? 's' : ''}`,
      remove: { guests: undefined },
    });
  }
  if (filters.minRating) {
    list.push({
      key: 'rating',
      label: ratingLabel(filters.minRating),
      remove: { minRating: undefined },
    });
  }
  for (const slug of filters.origins ?? []) {
    const rest = filters.origins!.filter((s) => s !== slug);
    list.push({
      key: `origin-${slug}`,
      label: origins.find((o) => o.slug === slug)?.name ?? slug,
      remove: { origins: rest.length ? rest : undefined },
    });
  }
  for (const code of filters.languages ?? []) {
    const rest = filters.languages!.filter((l) => l !== code);
    list.push({
      key: `language-${code}`,
      label: `Parle ${languageName(code).toLowerCase()}`,
      remove: { languages: rest.length ? rest : undefined },
    });
  }
  if (filters.verifiedOnly) {
    list.push({ key: 'verified', label: 'Profil vérifié', remove: { verifiedOnly: undefined } });
  }
  return list;
}
