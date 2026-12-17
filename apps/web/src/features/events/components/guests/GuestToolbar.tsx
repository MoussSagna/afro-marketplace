import { EVENT_GUEST_STATUS_ORDER, type EventGuestSummary } from '@afro/common';
import { Download, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';
import { GUEST_SORTS, type GuestFilters, type GuestSort } from '../../lib/guestList';

const STATUS_FILTERS = [
  { id: 'all', label: 'Tous' },
  ...EVENT_GUEST_STATUS_ORDER.map((id) => ({
    id,
    label: { pending: 'En attente', confirmed: 'Confirmés', declined: 'Déclinés' }[id],
  })),
] as const;

/** Recherche, filtre par réponse et par groupe, tri, export CSV de la liste affichée. */
export function GuestToolbar({
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  groups,
  summary,
  exportCount,
  onExport,
}: {
  filters: GuestFilters;
  onFiltersChange(filters: GuestFilters): void;
  sort: GuestSort;
  onSortChange(sort: GuestSort): void;
  groups: readonly string[];
  summary: EventGuestSummary;
  /** Le nombre d'invités affichés (toutes pages), ceux que l'export met dans le fichier. */
  exportCount: number;
  onExport(): void;
}) {
  const set = (patch: Partial<GuestFilters>) => onFiltersChange({ ...filters, ...patch });
  const count = (id: (typeof STATUS_FILTERS)[number]['id']) =>
    id === 'all' ? summary.guests.total : summary.guests[id];

  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b px-[18px] py-4">
      <div className="relative min-w-[220px] flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          aria-label="Rechercher un invité"
          placeholder="Rechercher un nom, un e-mail, un numéro…"
          value={filters.query}
          onChange={(e) => set({ query: e.target.value })}
          className="h-11 rounded-full border-input bg-card pr-11 pl-11 text-[15px] [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.query && (
          <button
            type="button"
            aria-label="Effacer la recherche"
            onClick={() => set({ query: '' })}
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
      {groups.length > 0 && (
        <NativeSelect
          aria-label="Groupe"
          value={filters.group}
          onChange={(e) => set({ group: e.target.value })}
          className="h-10 rounded-[10px] text-sm font-bold"
        >
          <option value="">Tous les groupes</option>
          {groups.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </NativeSelect>
      )}
      <NativeSelect
        aria-label="Trier par"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as GuestSort)}
        className="h-10 rounded-[10px] text-sm font-bold"
      >
        {GUEST_SORTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </NativeSelect>
      <Button
        variant="outline"
        onClick={onExport}
        disabled={exportCount === 0}
        title={`Exporter ${exportCount > 1 ? `les ${exportCount} invités affichés` : 'l’invité affiché'} en CSV`}
        className="h-10 rounded-[10px] text-sm font-bold"
      >
        <Download aria-hidden />
        Exporter CSV
      </Button>
      <div role="group" aria-label="Filtrer par réponse" className="flex w-full flex-wrap gap-1.5">
        {STATUS_FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filters.status === id}
            onClick={() => set({ status: id })}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm font-bold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              filters.status === id && 'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
            )}
          >
            {label} <small className="text-xs font-extrabold opacity-70">{count(id)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
