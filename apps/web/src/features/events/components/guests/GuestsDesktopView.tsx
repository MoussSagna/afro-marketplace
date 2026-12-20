import { guestFullName, type EventGuest, type PlannedEvent } from '@afro/common';
import { ChevronLeft, ChevronRight, FileUp, Pencil, Trash2, UserPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatInstantDayMonth } from '@/lib/dates';
import { plural } from '../../lib/eventDisplay';
import { NO_GUEST_FILTERS, hasGuestFilters } from '../../lib/guestList';
import { GuestBulkBar } from './GuestBulkBar';
import { GuestForm } from './GuestForm';
import { GuestStats } from './GuestStats';
import { GuestTable } from './GuestTable';
import { GuestToolbar } from './GuestToolbar';
import { GuestsDialogs, GuestsEmptyState, GuestsInfoNote, GuestsNoMatch } from './GuestsTabParts';
import type { GuestsViewState } from './useGuestsView';

/**
 * L'onglet « Invités » sur ordinateur : indicateurs, liste (recherche, filtres, tri, pages, actions groupées) et,
 * à droite, le panneau pour ajouter un invité ou modifier celui qu'on a choisi.
 */
export function GuestsDesktopView({
  event,
  guests,
  view,
}: {
  event: PlannedEvent;
  guests: EventGuest[];
  view: GuestsViewState;
}) {
  const {
    filters,
    sort,
    setSort,
    setPage,
    selection,
    setSelection,
    setStatus,
    remove,
    summary,
    groups,
    visible,
    pages,
    current,
    shown,
    editingGuest,
    selected,
    changeFilters,
    toggle,
    togglePage,
    exportCsv,
    changeSelectedStatus,
    startEdit,
    changeStatus,
    askDelete,
  } = view;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-4">
        {guests.length === 0 ? (
          <GuestsEmptyState plannedCount={event.guestCount} onImport={view.openImport} />
        ) : (
          <>
            <GuestStats
              summary={summary}
              planned={event.guestCount}
              active={filters.status}
              onSelect={(status) => changeFilters({ ...filters, status })}
            />
            <section
              aria-label="Liste des invités"
              className="overflow-hidden rounded-[20px] bg-card shadow-card"
            >
              {selected.length > 0 ? (
                <GuestBulkBar
                  count={selected.length}
                  selectableCount={visible.length}
                  onSelectAll={() => setSelection(new Set(visible.map((g) => g.id)))}
                  onStatusChange={changeSelectedStatus}
                  onExport={() => exportCsv(selected, { selection: true })}
                  onDelete={() => askDelete(selected)}
                  onClear={() => setSelection(new Set())}
                  pending={setStatus.isPending || remove.isPending}
                />
              ) : (
                <GuestToolbar
                  filters={filters}
                  onFiltersChange={changeFilters}
                  sort={sort}
                  onSortChange={setSort}
                  groups={groups}
                  summary={summary}
                  exportCount={visible.length}
                  onExport={() => exportCsv(visible)}
                />
              )}
              {visible.length === 0 ? (
                <GuestsNoMatch onClear={() => view.changeFilters(NO_GUEST_FILTERS)} />
              ) : (
                <GuestTable
                  guests={shown}
                  editingId={editingGuest?.id}
                  onEdit={startEdit}
                  onDelete={(guest) => askDelete([guest])}
                  onStatusChange={changeStatus}
                  statusPending={setStatus.isPending}
                  selected={selection}
                  onToggle={toggle}
                  onTogglePage={togglePage}
                />
              )}
              <div className="flex items-center justify-between gap-3 border-t px-[18px] py-3 text-sm text-muted-foreground">
                <span aria-live="polite">
                  {hasGuestFilters(filters)
                    ? `${plural(visible.length, 'invité')} sur ${guests.length}`
                    : plural(guests.length, 'invité')}
                  {pages > 1 && ` · page ${current} sur ${pages}`}
                </span>
                {pages > 1 && (
                  <nav aria-label="Pages" className="flex gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-9 rounded-[10px]"
                      aria-label="Page précédente"
                      disabled={current <= 1}
                      onClick={() => setPage(current - 1)}
                    >
                      <ChevronLeft aria-hidden />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-9 rounded-[10px]"
                      aria-label="Page suivante"
                      disabled={current >= pages}
                      onClick={() => setPage(current + 1)}
                    >
                      <ChevronRight aria-hidden />
                    </Button>
                  </nav>
                )}
              </div>
            </section>
          </>
        )}
      </div>
      <GuestPanel guests={guests} view={view} />

      <GuestsDialogs event={event} guests={guests} view={view} />
    </div>
  );
}

/** Le panneau de droite : ajouter un invité (ou importer un fichier), ou modifier celui qu'on a choisi. */
function GuestPanel({ guests, view }: { guests: EventGuest[]; view: GuestsViewState }) {
  const {
    setEditing,
    panelRef,
    groups,
    editingGuest,
    openImport,
    addGuest,
    updateGuest,
    askDelete,
  } = view;
  return (
    <aside
      ref={panelRef}
      aria-labelledby="guest-panel-title"
      className="flex flex-col rounded-[20px] bg-card p-5 shadow-card lg:sticky lg:top-24"
    >
      {editingGuest ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <h2
              id="guest-panel-title"
              className="flex items-center gap-2 font-sans text-[19px] font-black"
            >
              <Pencil className="size-[18px]" aria-hidden />
              Modifier l’invité
            </h2>
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-[10px]"
              aria-label="Fermer la modification"
              onClick={() => setEditing(null)}
            >
              <X aria-hidden />
            </Button>
          </div>
          <p className="mt-1 mb-4 text-[13px] text-muted-foreground">
            {guestFullName(editingGuest)} · ajouté le{' '}
            {formatInstantDayMonth(editingGuest.createdAt)}
            {editingGuest.updatedAt !== editingGuest.createdAt &&
              ` · modifié le ${formatInstantDayMonth(editingGuest.updatedAt)}`}
          </p>
          <GuestForm
            key={editingGuest.id}
            guest={editingGuest}
            guests={guests}
            groups={groups}
            submitLabel="Enregistrer"
            onSubmit={async (input) => {
              await updateGuest(editingGuest, input);
              setEditing(null);
            }}
            footer={
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 font-bold"
                  onClick={() => setEditing(null)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 font-bold text-destructive hover:bg-red-50 hover:text-destructive"
                  onClick={() => askDelete([editingGuest])}
                >
                  <Trash2 aria-hidden />
                  Supprimer
                </Button>
              </div>
            }
          />
        </>
      ) : (
        <>
          <h2
            id="guest-panel-title"
            className="flex items-center gap-2 font-sans text-[19px] font-black"
          >
            <UserPlus className="size-[18px]" aria-hidden />
            Ajouter un invité
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Un par un ici, ou toute une liste d’un coup.
          </p>
          <Button
            variant="outline"
            className="mt-3 mb-4 h-11 w-full rounded-full font-bold"
            onClick={openImport}
          >
            <FileUp aria-hidden />
            Importer un fichier CSV
          </Button>
          <GuestForm
            key="add"
            guests={guests}
            groups={groups}
            submitLabel="Ajouter l’invité"
            onSubmit={addGuest}
          />
        </>
      )}
      <div className="mt-4">
        <GuestsInfoNote />
      </div>
    </aside>
  );
}
