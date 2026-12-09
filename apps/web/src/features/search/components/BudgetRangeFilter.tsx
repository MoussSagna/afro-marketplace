import {
  BUDGET_RANGE_MAX,
  BUDGET_RANGE_STEP,
  budgetFromHandles,
  budgetHandles,
  formatPrice,
  isBarInRange,
  PRICE_HISTOGRAM_BARS,
  usePriceHistogram,
  type ProviderSearchFilters,
} from '@afro/common';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { handleLabel } from '../lib/activeFilters';

interface BudgetRangeFilterProps {
  filters: ProviderSearchFilters;
  onChange: (changes: Pick<ProviderSearchFilters, 'budgetMin' | 'budgetMax'>) => void;
}

/*
 * Deux <input type="range"> superposés : chacun garde le clavier (flèches, Début, Fin) et le lecteur
 * d'écran, sans rien réinventer. La piste des deux est transparente et ne capte pas la souris ;
 * seules les poignées (« thumb ») réagissent.
 */
const RANGE_CLASS = cn(
  'pointer-events-none absolute inset-x-0 top-0 h-7 w-full appearance-none bg-transparent outline-none',
  '[&::-webkit-slider-runnable-track]:h-7 [&::-webkit-slider-runnable-track]:bg-transparent',
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-0.5 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow-card',
  'focus-visible:[&::-webkit-slider-thumb]:ring-[3px] focus-visible:[&::-webkit-slider-thumb]:ring-ring',
  '[&::-moz-range-track]:bg-transparent',
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-card',
  'focus-visible:[&::-moz-range-thumb]:ring-[3px] focus-visible:[&::-moz-range-thumb]:ring-ring',
);

/**
 * Budget (PR 1 des filtres enrichis) : un curseur à deux poignées de 0 à 5 000 € et + (pas de 50 €),
 * avec au-dessus l'histogramme des prix « à partir de » qui se colore dans la fourchette.
 *
 * Pendant qu'on fait glisser, seul l'affichage bouge ; la recherche (l'adresse) change quand on
 * lâche la poignée, ou un court instant après la dernière flèche du clavier : pas de recherche
 * à chaque pas (et pas de poignée qui recule quand l'adresse revient en retard).
 */
export function BudgetRangeFilter({ filters, onChange }: BudgetRangeFilterProps) {
  const id = useId();
  const histogram = usePriceHistogram(filters);
  const [[min, max], setHandles] = useState(() =>
    budgetHandles(filters.budgetMin, filters.budgetMax),
  );

  // Les filtres changent ailleurs (« Tout effacer », une puce retirée) : les poignées suivent.
  const fromUrl = `${filters.budgetMin}-${filters.budgetMax}`;
  const [lastFromUrl, setLastFromUrl] = useState(fromUrl);
  if (fromUrl !== lastFromUrl) {
    setLastFromUrl(fromUrl);
    setHandles(budgetHandles(filters.budgetMin, filters.budgetMax));
  }

  /** Le minuteur du clavier : on attend une courte pause avant de lancer la recherche. */
  const keyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(keyTimer.current), []);

  function commit() {
    clearTimeout(keyTimer.current);
    const next = budgetFromHandles(min, max);
    if (next.budgetMin !== filters.budgetMin || next.budgetMax !== filters.budgetMax) {
      onChange(next);
    }
  }
  /** Flèches du clavier : une recherche 400 ms après la DERNIÈRE touche, pas une par pas de 50 €. */
  function commitSoon() {
    clearTimeout(keyTimer.current);
    keyTimer.current = setTimeout(commit, 400);
  }

  const counts = histogram.data ?? Array.from({ length: PRICE_HISTOGRAM_BARS }, () => 0);
  const highest = Math.max(1, ...counts);
  const percent = (amount: number) => (amount / BUDGET_RANGE_MAX) * 100;
  const commitEvents = { onPointerUp: commit, onKeyUp: commitSoon, onBlur: commit };

  return (
    <div className="grid gap-3">
      <div aria-hidden className="flex h-11 items-end gap-[3px] px-3" data-testid="price-histogram">
        {counts.map((count, index) => (
          <span
            key={index}
            className={cn(
              'flex-1 rounded-t-[2px] transition-colors',
              isBarInRange(index, min, max) ? 'bg-ochre' : 'bg-border',
            )}
            style={{ height: count ? `${12 + (88 * count) / highest}%` : '4%' }}
          />
        ))}
      </div>

      <div className="relative -mt-2 h-7">
        <div className="absolute inset-x-3 top-3 h-1 rounded-full bg-border" />
        <div
          className="absolute top-3 h-1 rounded-full bg-primary"
          style={{
            left: `calc(0.75rem + (100% - 1.5rem) * ${percent(min) / 100})`,
            width: `calc((100% - 1.5rem) * ${(percent(max) - percent(min)) / 100})`,
          }}
        />
        <input
          type="range"
          aria-label="Budget minimum"
          aria-valuetext={formatPrice(min)}
          min={0}
          max={BUDGET_RANGE_MAX}
          step={BUDGET_RANGE_STEP}
          value={min}
          onChange={(event) =>
            setHandles([Math.min(Number(event.target.value), max - BUDGET_RANGE_STEP), max])
          }
          {...commitEvents}
          // Les deux poignées au même endroit : celle qu'on peut encore bouger passe au-dessus.
          className={cn(RANGE_CLASS, min > BUDGET_RANGE_MAX / 2 ? 'z-20' : 'z-10')}
        />
        <input
          type="range"
          aria-label="Budget maximum"
          aria-valuetext={handleLabel(max)}
          min={0}
          max={BUDGET_RANGE_MAX}
          step={BUDGET_RANGE_STEP}
          value={max}
          onChange={(event) =>
            setHandles([min, Math.max(Number(event.target.value), min + BUDGET_RANGE_STEP)])
          }
          {...commitEvents}
          className={cn(RANGE_CLASS, 'z-10')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3" aria-live="polite" id={`${id}-amounts`}>
        <p className="grid rounded-[0.625rem] bg-card px-3 py-1.5 ring-1 ring-border">
          <span className="text-xs text-muted-foreground">Minimum</span>
          <span className="text-[0.9375rem] font-bold" data-testid="budget-min">
            {formatPrice(min)}
          </span>
        </p>
        <p className="grid rounded-[0.625rem] bg-card px-3 py-1.5 ring-1 ring-border">
          <span className="text-xs text-muted-foreground">Maximum</span>
          <span className="text-[0.9375rem] font-bold" data-testid="budget-max">
            {handleLabel(max)}
          </span>
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        Prix « à partir de ». Les prestataires sur devis restent affichés.
      </p>
    </div>
  );
}
