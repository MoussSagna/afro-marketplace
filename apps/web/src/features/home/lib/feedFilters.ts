import type { Category, ProviderCard, ProviderSearchFilters } from '@afro/common';
import {
  Baby,
  Camera,
  Ellipsis,
  Flower2,
  Gem,
  LayoutGrid,
  Music,
  PartyPopper,
  Shirt,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';

/**
 * Un filtre du feed de l'accueil (la rangée de pilules sous la recherche).
 *
 * Chaque filtre est traduit en filtres de la **recherche existante** (`searchProviders`) :
 * - un type d'événement (Mariage, Anniversaire, Baptême) → un mot cherché dans la présentation (`q`) ;
 * - une famille de prestations (Traiteur, Décoration…) → le slug d'une catégorie principale du catalogue,
 *   qui inclut ses sous-catégories (`category`).
 * « Autres prestations » n'a pas d'équivalent côté serveur (la recherche ne prend qu'une catégorie) :
 * on charge tout, puis on garde les prestataires d'une famille qu'aucune pilule ne couvre (voir `matchesFeedFilter`).
 */
export interface FeedFilter {
  id: string;
  label: string;
  icon: LucideIcon;
  search: Pick<ProviderSearchFilters, 'q' | 'category'>;
}

export const FEED_FILTERS = [
  { id: 'tout', label: 'Tout', icon: LayoutGrid, search: {} },
  { id: 'mariage', label: 'Mariage', icon: Gem, search: { q: 'mariage' } },
  { id: 'anniversaire', label: 'Anniversaire', icon: PartyPopper, search: { q: 'anniversaire' } },
  { id: 'bapteme', label: 'Baptême', icon: Baby, search: { q: 'baptême' } },
  {
    id: 'traiteur',
    label: 'Traiteur',
    icon: UtensilsCrossed,
    search: { category: 'traiteur-boissons' },
  },
  { id: 'decoration', label: 'Décoration', icon: Flower2, search: { category: 'deco-location' } },
  { id: 'mode', label: 'Mode & tenues', icon: Shirt, search: { category: 'mode-tenues' } },
  {
    id: 'beaute',
    label: 'Beauté & bien-être',
    icon: Sparkles,
    search: { category: 'beaute-soins' },
  },
  {
    id: 'musique',
    label: 'Musique & DJ',
    icon: Music,
    search: { category: 'musique-animation' },
  },
  { id: 'photo', label: 'Photographie', icon: Camera, search: { category: 'photo-video' } },
  { id: 'autres', label: 'Autres prestations', icon: Ellipsis, search: {} },
] as const satisfies readonly FeedFilter[];

export type FeedFilterId = (typeof FEED_FILTERS)[number]['id'];

export const DEFAULT_FEED_FILTER: FeedFilterId = 'tout';

/** Le paramètre de l'adresse qui garde le filtre choisi (`/?filtre=mariage`). */
export const FEED_FILTER_PARAM = 'filtre';

/** Le filtre lu dans l'adresse ; « Tout » si absent ou inconnu. */
export function feedFilterFromParam(value: string | null): FeedFilter & { id: FeedFilterId } {
  return FEED_FILTERS.find((filter) => filter.id === value) ?? FEED_FILTERS[0];
}

/** Les catégories principales déjà couvertes par une pilule (Traiteur, Décoration…). */
const COVERED_GROUP_SLUGS = new Set<string>(
  FEED_FILTERS.flatMap((filter) => ('category' in filter.search ? [filter.search.category] : [])),
);

/**
 * Garde-t-on ce prestataire pour ce filtre, une fois la recherche faite ?
 * Seul « Autres prestations » trie encore : on garde ceux qui ont au moins une catégorie
 * d'une famille sans pilule (Organisation & lieux, Services événementiels…).
 */
export function matchesFeedFilter(
  provider: Pick<ProviderCard, 'categoryIds'>,
  filterId: FeedFilterId,
  categories: Category[],
): boolean {
  if (filterId !== 'autres') return true;
  const byId = new Map(categories.map((category) => [category.id, category]));
  return provider.categoryIds.some((id) => {
    const category = byId.get(id);
    if (!category) return false;
    const group = category.parentId ? byId.get(category.parentId) : category;
    return group !== undefined && !COVERED_GROUP_SLUGS.has(group.slug);
  });
}
