import { eventTypeSchema } from '../schemas/quoteRequest';
import type { Category, EventType, ProviderSearchFilters } from '../types';
import { LANGUAGE_LABELS } from './labels';

/*
 * Les choix du panneau des filtres, partagés par le site et l'app.
 *
 * « Type de prestation » : plusieurs sous-catégories à la fois (« Traiteurs » ET « Pâtisserie »).
 *
 * On propose les sous-catégories du GROUPE de la recherche :
 * - la catégorie cherchée est un groupe (« Traiteur & boissons ») → ses sous-catégories ;
 * - c'est une sous-catégorie (« Traiteurs », depuis l'accueil) → les sous-catégories de son groupe,
 *   celle-là déjà cochée. En cocher une autre transforme la recherche en « groupe + 2 sous-catégories ».
 * Pas de catégorie, ou une page catégorie d'une sous-catégorie (imposée) → rien à proposer.
 */

export interface SubcategoryChoice {
  group: Category;
  options: Category[];
  /** Les slugs cochés. */
  selected: string[];
}

export function subcategoryChoice(
  categories: Category[] | undefined,
  filters: Pick<ProviderSearchFilters, 'category' | 'subcategories'>,
  { locked = false }: { locked?: boolean } = {},
): SubcategoryChoice | undefined {
  const current = categories?.find((c) => c.slug === filters.category);
  if (!categories || !current) return undefined;
  // Page d'une sous-catégorie : la catégorie est imposée, on ne peut pas en ajouter d'autres.
  if (locked && current.parentId) return undefined;
  const group = current.parentId ? categories.find((c) => c.id === current.parentId) : current;
  if (!group) return undefined;
  const options = categories
    .filter((c) => c.parentId === group.id)
    .sort((a, b) => a.order - b.order);
  if (options.length === 0) return undefined;
  const selected = filters.subcategories?.length
    ? filters.subcategories
    : current.parentId
      ? [current.slug]
      : [];
  return { group, options, selected };
}

/**
 * Cocher ou décocher une sous-catégorie : ce qu'il faut changer dans la recherche.
 * La catégorie devient le groupe (sauf sur une page catégorie, où elle est imposée).
 */
export function toggleSubcategory(
  choice: SubcategoryChoice,
  slug: string,
  { locked = false }: { locked?: boolean } = {},
): Pick<ProviderSearchFilters, 'category' | 'subcategories'> {
  const next = choice.selected.includes(slug)
    ? choice.selected.filter((s) => s !== slug)
    : [...choice.selected, slug];
  const subcategories = next.length ? next : undefined;
  return locked ? { subcategories } : { category: choice.group.slug, subcategories };
}

/** Ajoute ou retire une valeur d'une liste de filtres ; une liste vide devient `undefined`. */
export function toggleInList<T extends string>(list: T[] | undefined, value: T): T[] | undefined {
  const current = list ?? [];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return next.length ? next : undefined;
}

/**
 * Les codes du filtre « Langues parlées », dans l'ordre de la liste commune.
 * Le français n'y est pas : tous les prestataires le parlent, le cocher ne filtrerait rien.
 */
export const FILTER_LANGUAGES: string[] = Object.keys(LANGUAGE_LABELS).filter(
  (code) => code !== 'fr',
);

/** Les types du filtre « Événement » et du profil prestataire (« Autre » ne filtre rien : il n'y est pas). */
export const FILTER_EVENT_TYPES: EventType[] = eventTypeSchema.options.filter(
  (type) => type !== 'other',
);
