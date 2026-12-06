import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { FEED_FILTERS, type FeedFilterId } from '../lib/feedFilters';

interface FeedCategoryFiltersProps {
  active: FeedFilterId;
  onChange: (id: FeedFilterId) => void;
  className?: string;
}

/**
 * Les pilules de filtre du feed (Tout, Mariage, Anniversaire…), sur une seule ligne.
 * Trop longue pour l'écran : elle défile à l'horizontale, sans barre de défilement visible,
 * et la pilule choisie revient dans le champ de vision.
 * Icône Lucide sur les très grands écrans (dès 1536 px).
 * Chaque pilule est un bouton « bascule » (`aria-pressed`) : le lecteur d'écran annonce celle qui est active.
 */
export function FeedCategoryFilters({ active, onChange, className }: FeedCategoryFiltersProps) {
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // `scrollIntoView` n'existe pas dans jsdom (tests) : d'où le `?.`.
    activeRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  return (
    <div
      role="group"
      aria-label="Filtrer les inspirations"
      className={cn(
        'overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <div className="mx-auto flex w-max gap-1.5 px-0.5 py-1 xl:gap-2">
        {FEED_FILTERS.map(({ id, label, icon: Icon }) => {
          const isActive = id === active;
          return (
            <button
              key={id}
              ref={isActive ? activeRef : undefined}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(id)}
              className={cn(
                'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 ease-out outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none',
                isActive
                  ? 'bg-foreground text-background shadow-[0_4px_14px_rgba(43,26,18,0.18)]'
                  : 'bg-muted text-foreground hover:bg-secondary',
              )}
            >
              {/* Icônes à partir de 1536 px : en dessous, les 11 pilules tiennent ainsi sur une ligne à 1440 px. */}
              <Icon aria-hidden className="hidden size-4 2xl:block" strokeWidth={2.2} />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
