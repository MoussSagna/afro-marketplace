import { eventGuestCsvTemplate, type EventGuest, type PlannedEvent } from '@afro/common';
import { Download, FileUp, Plus, Trash2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { downloadCsv } from '@/lib/downloadCsv';
import { cn } from '@/lib/utils';
import { NO_GUEST_FILTERS } from '../../lib/guestList';
import { GuestCards } from './GuestCards';
import {
  GuestFiltersSheet,
  GuestFormSheet,
  GuestImportSheet,
  GuestSheet,
} from './GuestPhoneSheets';
import { GuestPhoneToolbar } from './GuestPhoneToolbar';
import { GuestStats } from './GuestStats';
import { GuestBulkStatusMenu } from './GuestStatus';
import { GuestsDialogs, GuestsEmptyState, GuestsInfoNote, GuestsNoMatch } from './GuestsTabParts';
import { PHONE_PAGE_SIZE, type GuestsViewState } from './useGuestsView';

/** Un bouton de la barre d'actions groupées du téléphone (fond brun). */
const PHONE_BULK_ACTION =
  'inline-flex h-12 items-center gap-2 rounded-full px-4 text-[15px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 [&_svg]:size-5';

/**
 * L'onglet « Invités » sur téléphone (PR 5a, 5b) : des cartes, la fiche d'un invité et le formulaire dans des
 * panneaux du bas, « Importer » et « Ajouter un invité » fixés en bas de l'écran ; « Sélectionner » met des cases
 * sur les cartes et remplace ces deux boutons par les actions groupées (réponse, export, suppression).
 */
export function GuestsPhoneView({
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
    selection,
    setSelection,
    setSheetId,
    form,
    setForm,
    filtersOpen,
    setFiltersOpen,
    phoneLimit,
    setPhoneLimit,
    selecting,
    setSelecting,
    importSheetOpen,
    setImportSheetOpen,
    setStatus,
    remove,
    summary,
    groups,
    visible,
    selected,
    sheetGuest,
    openImport,
    stopSelecting,
    changeFilters,
    toggle,
    exportCsv,
    changeSelectedStatus,
    changeStatus,
    addGuest,
    updateGuest,
    askDelete,
  } = view;
  const cards = visible.slice(0, phoneLimit);
  return (
    <div className="flex flex-col gap-4">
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
          <section aria-label="Liste des invités" className="flex flex-col gap-3">
            <GuestPhoneToolbar
              filters={filters}
              onFiltersChange={changeFilters}
              sort={sort}
              summary={summary}
              total={guests.length}
              shown={visible.length}
              onOpenFilters={() => setFiltersOpen(true)}
              onStartSelection={selecting ? undefined : () => setSelecting(true)}
            />
            {selecting && (
              <div className="sticky top-[calc(132px+env(safe-area-inset-top))] z-20 flex items-center gap-2 rounded-[18px] bg-card p-1.5 shadow-card">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-full"
                  aria-label="Annuler la sélection"
                  onClick={stopSelecting}
                >
                  <X aria-hidden />
                </Button>
                <p aria-live="polite" className="flex-1 text-center font-extrabold">
                  {selected.length === 0
                    ? 'Touche les invités à sélectionner'
                    : selected.length > 1
                      ? `${selected.length} sélectionnés`
                      : '1 sélectionné'}
                </p>
                <Button
                  variant="ghost"
                  className="h-11 rounded-full px-3 font-extrabold text-primary"
                  onClick={() =>
                    setSelection(
                      selected.length === visible.length
                        ? new Set()
                        : new Set(visible.map((g) => g.id)),
                    )
                  }
                >
                  {selected.length === visible.length ? 'Aucun' : 'Tout'}
                </Button>
              </div>
            )}
            {visible.length === 0 ? (
              <div className="rounded-[20px] bg-card shadow-card">
                <GuestsNoMatch onClear={() => view.changeFilters(NO_GUEST_FILTERS)} />
              </div>
            ) : (
              <GuestCards
                guests={cards}
                selected={selecting ? selection : undefined}
                onToggle={toggle}
                onOpen={(guest) => setSheetId(guest.id)}
                onStatusChange={changeStatus}
                statusPending={setStatus.isPending}
              />
            )}
            {visible.length > cards.length && (
              <Button
                variant="outline"
                className="h-12 rounded-full font-bold"
                onClick={() => setPhoneLimit(phoneLimit + PHONE_PAGE_SIZE)}
              >
                Voir {Math.min(PHONE_PAGE_SIZE, visible.length - cards.length)} de plus (
                {visible.length - cards.length} restants)
              </Button>
            )}
          </section>
        </>
      )}
      <GuestsInfoNote />

      {/* Les deux actions restent sous le pouce, fixées en bas de l'écran (comme sur les autres onglets) :
            posées dans <body> par un portail, leur place est réservée en bas de la page (`data-phone-action-bar`). */}
      {createPortal(
        selecting ? (
          <div
            data-phone-action-bar
            role="toolbar"
            aria-label="Actions sur les invités sélectionnés"
            className="fixed inset-x-0 bottom-0 z-30 flex gap-2 bg-[#5a2410] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-primary-foreground"
          >
            <GuestBulkStatusMenu
              label="Réponse"
              disabled={selected.length === 0 || setStatus.isPending}
              onChange={changeSelectedStatus}
              triggerClassName={cn(PHONE_BULK_ACTION, 'flex-1 justify-center bg-white/12')}
            />
            <button
              type="button"
              aria-label="Exporter la sélection"
              disabled={selected.length === 0}
              onClick={() => exportCsv(selected, { selection: true })}
              className={cn(PHONE_BULK_ACTION, 'w-12 justify-center bg-white/12 px-0')}
            >
              <Download aria-hidden />
            </button>
            <button
              type="button"
              disabled={selected.length === 0 || remove.isPending}
              onClick={() => askDelete(selected)}
              className={cn(
                PHONE_BULK_ACTION,
                'flex-1 justify-center bg-[#fde8e4] text-destructive',
              )}
            >
              <Trash2 aria-hidden />
              Supprimer
            </button>
          </div>
        ) : (
          <div
            data-phone-action-bar
            className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
          >
            <Button
              variant="outline"
              size="lg"
              className="h-12 rounded-full px-5 font-bold"
              onClick={() => setImportSheetOpen(true)}
            >
              <FileUp aria-hidden />
              Importer
            </Button>
            <Button
              variant="cta"
              size="lg"
              className="h-12 flex-1 rounded-full font-bold"
              onClick={() => setForm({ open: true })}
            >
              <Plus aria-hidden />
              Ajouter un invité
            </Button>
          </div>
        ),
        document.body,
      )}

      <GuestImportSheet
        open={importSheetOpen}
        onOpenChange={setImportSheetOpen}
        onChooseFile={() => {
          setImportSheetOpen(false);
          openImport();
        }}
        onDownloadTemplate={() => {
          setImportSheetOpen(false);
          downloadCsv('modele-invites-wenzee.csv', eventGuestCsvTemplate());
        }}
      />

      <GuestSheet
        guest={sheetGuest}
        onOpenChange={(open) => !open && setSheetId(null)}
        onStatusChange={changeStatus}
        statusPending={setStatus.isPending}
        onEdit={(guest) => {
          setSheetId(null);
          setForm({ open: true, guest });
        }}
        onDelete={(guest) => {
          setSheetId(null);
          askDelete([guest]);
        }}
      />
      <GuestFormSheet
        open={form.open}
        onOpenChange={(open) => setForm({ ...form, open })}
        guest={form.guest}
        guests={guests}
        groups={groups}
        onSubmit={async (input) => {
          if (form.guest) await updateGuest(form.guest, input);
          else await addGuest(input);
          setForm({ ...form, open: false });
        }}
      />
      <GuestFiltersSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        groups={groups}
        group={filters.group}
        onGroupChange={(group) => changeFilters({ ...filters, group })}
        sort={sort}
        onSortChange={setSort}
        footer={
          <Button
            variant="outline"
            className="h-12 rounded-full font-bold"
            disabled={visible.length === 0}
            onClick={() => exportCsv(visible)}
          >
            <Download aria-hidden />
            Exporter {visible.length > 1 ? `les ${visible.length} invités` : 'l’invité'} en CSV
          </Button>
        }
      />
      <GuestsDialogs event={event} guests={guests} view={view} />
    </div>
  );
}
