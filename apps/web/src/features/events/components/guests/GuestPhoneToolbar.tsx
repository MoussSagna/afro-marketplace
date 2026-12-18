import type { EventGuestSummary } from '@afro/common';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { plural } from '../../lib/eventDisplay';
import {
  GUEST_SORTS,
  GUEST_STATUS_FILTERS,
  hasGuestFilters,
  type GuestFilters,
  type GuestSort,
} from '../../lib/guestList';

/**
 * La recherche de l'onglet « Invités » sur téléphone (maquette `telephone`) : le champ, le bouton
 * « Trier et filtrer » (groupe, tri, export), les pastilles des réponses qui défilent de côté, puis
 * le nombre d'invités affichés et le tri choisi.
 */
export function GuestPhoneToolbar({
  filters,
  onFiltersChange,
  sort,
  summary,
  total,
  shown,
  onOpenFilters,
  onStartSelection,
}: {
  filters: GuestFilters;
  onFiltersChange(filters: GuestFilters): void;
  sort: GuestSort;
  summary: EventGuestSummary;
  /** Tous les invités de l'événement. */
  total: number;
  /** Les invités qui correspondent à la recherche et aux filtres. */
  shown: number;
  onOpenFilters(): void;
  /** « Sélectionner » : passe la liste en mode sélection (absent : déjà en mode sélection). */
  onStartSelection?(): void;
}) {
  const set = (patch: Partial<GuestFilters>) => onFiltersChange({ ...filters, ...patch });
  const count = (id: (typeof GUEST_STATUS_FILTERS)[number]['id']) =>
    id === 'all' ? summary.guests.total : summary.guests[id];
  const sheetActive = filters.group !== '' || sort !== 'name';
  const sortLabel = GUEST_SORTS.find((s) => s.id === sort)?.label;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Rechercher un invité"
            placeholder="Rechercher un invité"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            className="h-12 rounded-full border-input bg-card pr-11 pl-11 text-base [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              onClick={() => set({ query: '' })}
              className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenFilters}
          aria-label={sheetActive ? 'Trier et filtrer (filtres actifs)' : 'Trier et filtrer'}
          className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <SlidersHorizontal className="size-5" aria-hidden />
          {sheetActive && (
            <span aria-hidden className="absolute top-2.5 right-2.5 size-2 rounded-full bg-cta" />
          )}
        </button>
      </div>

      <div
        role="group"
        aria-label="Filtrer par réponse"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]"
      >
        {GUEST_STATUS_FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filters.status === id}
            onClick={() => set({ status: id })}
            className={cn(
              'flex h-10 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] bg-card px-4 text-[15px] font-bold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring',
              filters.status === id && 'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
            )}
          >
            {label} <small className="text-xs font-extrabold opacity-70">{count(id)}</small>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-[15px] font-bold text-muted-foreground">
          {hasGuestFilters(filters)
            ? `${plural(shown, 'invité')} sur ${total}`
            : plural(total, 'invité')}
          {filters.group && ` · ${filters.group}`} · {sortLabel}
        </p>
        {onStartSelection && shown > 0 && (
          <button
            type="button"
            onClick={onStartSelection}
            className="shrink-0 rounded-md text-[15px] font-extrabold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sélectionner
          </button>
        )}
      </div>
    </div>
  );
}
