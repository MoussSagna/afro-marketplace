import { useCategories, type ProviderSearchFilters } from '@afro/common';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { cn } from '@/lib/utils';
import { compactSummary } from '../lib/compactSummary';
import {
  draftFromFilters,
  filtersFromDraft,
  useSearchDraft,
  type SearchDraftValues,
} from '../lib/searchDraft';
import { MobileSearch } from './guided-search/MobileSearch';
import { SearchPill } from './guided-search/SearchPill';
import { GuidedSearchActionContext } from './guided-search/useGuidedSearch';

interface ResultsSearchBarProps {
  filters: ProviderSearchFilters;
  /** Appelé avec la prestation, le mot-clé, la ville et la date choisis. */
  onSearch: (changes: Partial<ProviderSearchFilters>) => void;
  /** Le nombre de filtres actifs (pastille du bouton Filtres de la barre compacte, téléphone). */
  activeFilters?: number;
  /** Le bouton Filtres de la barre compacte (téléphone) : ouvre le panneau des filtres. Absent : pas de bouton. */
  onOpenFilters?: () => void;
  className?: string;
}

/** L'entrée de la barre compacte : 260 ms, sans rebond (entre 200 et 300 ms), comme l'app mobile. */
const ENTER = { duration: 0.26, ease: [0.33, 1, 0.68, 1] as const };

/**
 * La recherche en haut des résultats : **la même que celle de l'accueil** (`SearchBar`), à deux différences près :
 * - elle part des filtres de l'adresse (le lien ouvert, la recherche précédente) ;
 * - « Rechercher » met à jour la page au lieu d'y retourner, et garde les autres filtres (origines, note, tri…).
 * Tablette et ordinateur : la pilule « Quoi ? / Où ? / Quand ? ».
 * Téléphone : la barre compacte façon Airbnb, comme l'app mobile : flèche retour (vers l'accueil), résumé sur
 * deux lignes (il ouvre le plein écran par étapes) et bouton Filtres rond.
 */
export function ResultsSearchBar({
  filters,
  onSearch,
  activeFilters = 0,
  onOpenFilters,
  className,
}: ResultsSearchBarProps) {
  const { category, q, city, date } = filters;
  const navigate = useNavigate();
  const categories = useCategories();
  const reduceMotion = useReducedMotion() ?? false;
  const summary = compactSummary(filters, categories.data?.find((c) => c.slug === category)?.name);

  // Le brouillon (partagé par toutes les barres) reprend les filtres de l'adresse à chaque changement.
  useEffect(() => {
    useSearchDraft.getState().set(draftFromFilters({ category, q, city, date }));
  }, [category, q, city, date]);

  const search = (draft: SearchDraftValues) => {
    const next = filtersFromDraft(draft);
    onSearch({ category: next.category, q: next.q, city: next.city, date: next.date });
  };

  return (
    <GuidedSearchActionContext.Provider value={search}>
      <div data-search-top className={cn('w-full', className)}>
        <SearchPill className="hidden md:block lg:mx-auto lg:max-w-[1120px]" />
        <div
          data-testid="compact-search-header"
          className="flex items-center gap-2 md:hidden max-[379px]:gap-1.5"
        >
          <motion.button
            type="button"
            aria-label="Quitter la recherche"
            onClick={() => void navigate('/')}
            initial={reduceMotion ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...ENTER, delay: reduceMotion ? 0 : 0.08 }}
            className="flex size-12 shrink-0 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring active:bg-muted max-[379px]:size-11"
          >
            <ArrowLeft className="size-6" aria-hidden />
          </motion.button>
          <motion.div
            className="min-w-0 flex-1"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={ENTER}
          >
            <MobileSearch trigger="compact" summary={summary} />
          </motion.div>
          {onOpenFilters && (
            <motion.button
              type="button"
              aria-label={
                activeFilters > 0
                  ? `Filtres, ${activeFilters} actif${activeFilters > 1 ? 's' : ''}`
                  : 'Filtres'
              }
              onClick={onOpenFilters}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ ...ENTER, delay: reduceMotion ? 0 : 0.08 }}
              className="relative flex size-[52px] shrink-0 items-center justify-center rounded-full bg-muted text-foreground outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring max-[379px]:size-12"
            >
              <SlidersHorizontal className="size-5" aria-hidden />
              {activeFilters > 0 && (
                <span className="absolute -top-0.5 -right-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-primary px-1 text-xs font-bold text-primary-foreground">
                  {activeFilters}
                </span>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </GuidedSearchActionContext.Provider>
  );
}
