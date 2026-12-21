import { useCategories, useCulturalOrigins, type ProviderSearchFilters } from '@afro/common';
import { BadgeCheck, Car, Check, Gem, Star, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { activeFilters } from '../lib/activeFilters';
import { toggleInList } from '../lib/languages';
import { travelLabel, useTravelZone } from '../lib/useTravelZone';

interface FilterChipsProps {
  filters: ProviderSearchFilters;
  onChange: (changes: Partial<ProviderSearchFilters>) => void;
  onReset: () => void;
  /** Page catégorie : la catégorie est imposée, pas de puce pour la retirer. */
  lockedCategory?: boolean;
}

/** Note de la puce rapide « 4,5 et plus ». */
const TOP_RATING = 4.5;

function QuickChip({
  pressed,
  onClick,
  icon,
  disabled,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  disabled?: boolean;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex h-10 disabled:opacity-60 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ring-1 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring',
        pressed
          ? 'bg-foreground text-background ring-foreground'
          : 'bg-card text-foreground ring-border hover:bg-muted',
      )}
    >
      {pressed ? <Check className="size-4" aria-hidden /> : icon}
      {children}
    </button>
  );
}

/**
 * Au-dessus des résultats : les filtres rapides (puces qu'on active d'un clic ; « Se déplace jusqu'à
 * Paris » seulement avec une ville) et la liste des
 * filtres actifs, chacun avec sa ✕, plus « Tout effacer ». Tout passe par l'adresse (`onChange`).
 */
export function FilterChips({ filters, onChange, onReset, lockedCategory }: FilterChipsProps) {
  const id = useId();
  const travel = useTravelZone();
  const categories = useCategories();
  const origins = useCulturalOrigins();
  const active = activeFilters(filters, {
    categories: categories.data,
    origins: origins.data,
    lockedCategory,
  });

  return (
    <div className="mb-5 grid gap-3 lg:mb-6">
      <div role="group" aria-label="Filtres rapides" className="flex flex-wrap items-center gap-2">
        <QuickChip
          pressed={filters.verifiedOnly ?? false}
          onClick={() => onChange({ verifiedOnly: filters.verifiedOnly ? undefined : true })}
          icon={<BadgeCheck className="size-4 fill-title-accent text-card" aria-hidden />}
        >
          Profil vérifié
        </QuickChip>
        <QuickChip
          pressed={filters.minRating === TOP_RATING}
          onClick={() =>
            onChange({ minRating: filters.minRating === TOP_RATING ? undefined : TOP_RATING })
          }
          icon={<Star className="size-4 fill-ochre text-ochre" aria-hidden />}
        >
          4,5 et plus
        </QuickChip>
        <QuickChip
          pressed={filters.eventTypes?.includes('wedding') ?? false}
          onClick={() => onChange({ eventTypes: toggleInList(filters.eventTypes, 'wedding') })}
          icon={<Gem className="size-4" aria-hidden />}
        >
          Mariage
        </QuickChip>
        {filters.city && (
          <QuickChip
            pressed={!!filters.travelTo}
            disabled={travel.pending}
            onClick={async () => {
              if (filters.travelTo) {
                onChange({ travelTo: undefined });
                return;
              }
              const center = await travel.locate(filters.city!);
              if (center) onChange({ travelTo: center });
            }}
            icon={<Car className="size-4" aria-hidden />}
          >
            {travelLabel(filters.city)}
          </QuickChip>
        )}
        {travel.error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {travel.error}
          </p>
        )}
      </div>

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground" id={`${id}-active`}>
            Filtres actifs :
          </span>
          <ul aria-labelledby={`${id}-active`} className="contents">
            {active.map((filter) => (
              <li key={filter.key}>
                <button
                  type="button"
                  onClick={() => onChange(filter.remove)}
                  aria-label={`Retirer le filtre : ${filter.label}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-semibold text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  {filter.label}
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onReset}
            className="rounded-sm px-1 text-sm font-bold text-primary underline underline-offset-4 outline-none hover:text-primary-hover focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            Tout effacer
          </button>
        </div>
      )}
    </div>
  );
}
