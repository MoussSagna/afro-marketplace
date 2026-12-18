import {
  ApiError,
  EVENT_GUEST_STATUS_LABELS,
  eventGuestsCsvFileName,
  eventGuestsToCsv,
  guestFullName,
  summarizeEventGuests,
  useAddEventGuest,
  useDeleteEventGuests,
  useEventGuests,
  useSetEventGuestsStatus,
  useUpdateEventGuest,
  type EventGuest,
  type EventGuestStatus,
  type PlannedEvent,
} from '@afro/common';
import {
  ChevronLeft,
  ChevronRight,
  CloudOff,
  FileUp,
  Info,
  Pencil,
  RefreshCw,
  SearchX,
  Trash2,
  UserPlus,
  UserRoundPlus,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { downloadCsv } from '@/lib/downloadCsv';
import { toast } from '@/stores/toasts';
import { plural } from '../../lib/eventDisplay';
import {
  NO_GUEST_FILTERS,
  formatGuestDay,
  filterGuests,
  guestGroups,
  guestsPage,
  hasGuestFilters,
  namesList,
  pageCount,
  sortGuests,
  type GuestFilters,
  type GuestSort,
} from '../../lib/guestList';
import { GuestBulkBar } from './GuestBulkBar';
import { GuestForm } from './GuestForm';
import { GuestImportDialog } from './GuestImportDialog';
import { GuestStats } from './GuestStats';
import { GuestTable } from './GuestTable';
import { GuestToolbar } from './GuestToolbar';

/**
 * L'onglet « Invités » de « Mon événement » : indicateurs, liste (recherche, filtres, tri, pages) et,
 * à droite, le panneau pour ajouter un invité ou modifier celui qu'on a choisi. Tout se met à jour
 * tout de suite après chaque action (le cache de la liste est mis à jour par les hooks). Cocher des
 * invités fait apparaître la barre d'actions groupées (réponse, export CSV, suppression).
 */
export function GuestsTab({ event }: { event: PlannedEvent }) {
  const guestsQuery = useEventGuests(event.id);

  if (guestsQuery.isPending) return <GuestsSkeleton />;
  if (guestsQuery.isError) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-14 text-center shadow-card">
        <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-red-50 text-destructive">
          <CloudOff className="size-8" aria-hidden />
        </span>
        <h2 className="font-sans text-xl font-black">Impossible de charger tes invités</h2>
        <p className="max-w-md text-muted-foreground">
          La connexion a été interrompue. Tes invités sont bien enregistrés : réessaie dans un
          instant.
        </p>
        <Button
          onClick={() => void guestsQuery.refetch()}
          className="h-11 rounded-full px-5 font-bold"
        >
          <RefreshCw aria-hidden />
          Réessayer
        </Button>
      </section>
    );
  }
  return <GuestsView event={event} guests={guestsQuery.data} />;
}

function GuestsView({ event, guests }: { event: PlannedEvent; guests: EventGuest[] }) {
  const [filters, setFilters] = useState<GuestFilters>(NO_GUEST_FILTERS);
  const [sort, setSort] = useState<GuestSort>('name');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<EventGuest | null>(null);
  /** Les invités à supprimer (un seul depuis sa ligne, plusieurs depuis la barre d'actions). */
  const [deleting, setDeleting] = useState<EventGuest[]>([]);
  // À part : les textes restent ceux des invités choisis pendant la fermeture de la fenêtre.
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selection, setSelection] = useState<ReadonlySet<string>>(() => new Set());
  const [importOpen, setImportOpen] = useState(false);
  // Une fenêtre d'import neuve à chaque ouverture (étape 1, aucun fichier).
  const [importKey, setImportKey] = useState(0);
  function openImport() {
    setImportKey((k) => k + 1);
    setImportOpen(true);
  }
  const panelRef = useRef<HTMLElement>(null);
  const add = useAddEventGuest(event.id);
  const update = useUpdateEventGuest(event.id);
  const setStatus = useSetEventGuestsStatus(event.id);
  const remove = useDeleteEventGuests(event.id);

  const summary = useMemo(() => summarizeEventGuests(guests), [guests]);
  const groups = useMemo(() => guestGroups(guests), [guests]);
  const visible = useMemo(
    () => sortGuests(filterGuests(guests, filters), sort),
    [guests, filters, sort],
  );
  const pages = pageCount(visible.length);
  const current = Math.min(page, pages);
  const shown = guestsPage(visible, current);
  // L'invité modifié, à jour (il a pu changer de réponse depuis la liste).
  const editingGuest = editing && guests.find((g) => g.id === editing.id);
  // Les invités cochés, toujours présents dans la liste et dans l'ordre affiché.
  const selected = visible.filter((g) => selection.has(g.id));

  // Changer la recherche ou les filtres décoche tout : on n'agit jamais sur des invités qu'on ne voit pas.
  function changeFilters(next: GuestFilters) {
    setFilters(next);
    setPage(1);
    setSelection(new Set());
  }

  function toggle(guest: EventGuest) {
    const next = new Set(selection);
    if (!next.delete(guest.id)) next.add(guest.id);
    setSelection(next);
  }

  function togglePage(select: boolean) {
    const next = new Set(selection);
    for (const guest of shown) {
      if (select) next.add(guest.id);
      else next.delete(guest.id);
    }
    setSelection(next);
  }

  function exportCsv(list: readonly EventGuest[], { selection = false } = {}) {
    const fileName = eventGuestsCsvFileName(event.name, { selection });
    downloadCsv(fileName, eventGuestsToCsv(list));
    toast({
      title: 'Fichier CSV téléchargé',
      description: `${fileName} : ${plural(list.length, 'invité')}.`,
    });
  }

  function changeSelectedStatus(status: EventGuestStatus) {
    const list = selected;
    setStatus.mutate(
      { guestIds: list.map((g) => g.id), status },
      {
        onSuccess: () =>
          toast({
            title: list.length > 1 ? 'Réponses enregistrées' : 'Réponse enregistrée',
            description: `${plural(list.length, 'invité')} : « ${EVENT_GUEST_STATUS_LABELS[status]} ».`,
          }),
        onError: (error) =>
          toast({
            tone: 'info',
            title: 'Réponses non enregistrées',
            description: error instanceof ApiError ? error.message : 'Réessaie dans un instant.',
          }),
      },
    );
  }

  function startEdit(guest: EventGuest) {
    setEditing(guest);
    panelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }

  function changeStatus(guest: EventGuest, status: EventGuestStatus) {
    setStatus.mutate(
      { guestIds: [guest.id], status },
      {
        onSuccess: () =>
          toast({
            title: 'Réponse enregistrée',
            description: `${guestFullName(guest)} : « ${EVENT_GUEST_STATUS_LABELS[status]} ».`,
          }),
        onError: (error) =>
          toast({
            tone: 'info',
            title: 'Réponse non enregistrée',
            description: error instanceof ApiError ? error.message : 'Réessaie dans un instant.',
          }),
      },
    );
  }

  function askDelete(list: EventGuest[]) {
    setDeleting(list);
    setDeleteOpen(true);
  }

  function confirmDelete() {
    const ids = new Set(deleting.map((g) => g.id));
    const names = namesList(deleting.map(guestFullName));
    remove.mutate([...ids], {
      onSuccess: () => {
        if (editing && ids.has(editing.id)) setEditing(null);
        setSelection(new Set([...selection].filter((id) => !ids.has(id))));
        setDeleteOpen(false);
        toast(
          ids.size > 1
            ? {
                title: `${ids.size} invités supprimés`,
                description: `${names} ne sont plus dans ta liste.`,
              }
            : { title: 'Invité supprimé', description: `${names} n’est plus dans ta liste.` },
        );
      },
    });
  }

  const panel = (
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
            {guestFullName(editingGuest)} · ajouté le {formatGuestDay(editingGuest.createdAt)}
            {editingGuest.updatedAt !== editingGuest.createdAt &&
              ` · modifié le ${formatGuestDay(editingGuest.updatedAt)}`}
          </p>
          <GuestForm
            key={editingGuest.id}
            guest={editingGuest}
            guests={guests}
            groups={groups}
            submitLabel="Enregistrer"
            onSubmit={async (input) => {
              await update.mutateAsync({ guestId: editingGuest.id, input });
              setEditing(null);
              toast({
                title: 'Invité modifié',
                description: `${input.firstName} ${input.lastName} est à jour.`,
              });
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
            onSubmit={async (input) => {
              await add.mutateAsync(input);
              toast({
                title: 'Invité ajouté',
                description: `${input.firstName} ${input.lastName} est dans ta liste.`,
              });
            }}
          />
        </>
      )}
      <p className="mt-4 flex gap-2 rounded-xl bg-muted p-3 text-[13px] leading-snug text-muted-foreground">
        <Info className="mt-px size-4 shrink-0" aria-hidden />
        Pour l’instant, c’est toi qui notes les réponses. L’envoi d’invitations avec un lien de
        réponse arrivera plus tard.
      </p>
    </aside>
  );

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-4">
        {guests.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-14 text-center shadow-card">
            <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-muted text-primary">
              <UserRoundPlus className="size-8" aria-hidden />
            </span>
            <h2 className="font-sans text-xl font-black">Ta liste d’invités est vide</h2>
            <p className="max-w-md text-muted-foreground">
              Ajoute tes invités avec le formulaire ou importe une liste (Excel, Google Sheets) : tu
              suivras ici qui vient et combien de personnes attendre.
            </p>
            <Button
              variant="outline"
              className="h-11 rounded-full px-5 font-bold"
              onClick={openImport}
            >
              <FileUp aria-hidden />
              Importer un fichier CSV
            </Button>
            <p className="text-sm text-muted-foreground">
              {plural(event.guestCount, 'invité')} prévus à la création de l’événement
            </p>
          </section>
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
                <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                  <SearchX className="size-8 text-primary" aria-hidden />
                  <h3 className="text-lg font-black">Aucun invité ne correspond</h3>
                  <Button
                    variant="link"
                    className="font-bold"
                    onClick={() => changeFilters(NO_GUEST_FILTERS)}
                  >
                    Effacer la recherche et les filtres
                  </Button>
                </div>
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
      {panel}

      <GuestImportDialog
        key={importKey}
        event={event}
        guests={guests}
        open={importOpen}
        onOpenChange={setImportOpen}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        icon={Trash2}
        {...deleteTexts(deleting)}
        onConfirm={confirmDelete}
        pending={remove.isPending}
        error={
          remove.error instanceof ApiError
            ? remove.error.message
            : remove.isError
              ? 'La suppression a échoué. Réessaie dans un instant.'
              : null
        }
      />
    </div>
  );
}

/** Le chargement : la forme de l'onglet (indicateurs, liste, panneau). */
function GuestsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement des invités"
      className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]"
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[86px] rounded-[20px]" />
          ))}
        </div>
        <Skeleton className="h-16 rounded-[20px]" />
        <Skeleton className="h-96 rounded-[20px]" />
      </div>
      <Skeleton className="h-[640px] rounded-[20px]" />
    </div>
  );
}

/** Les textes de la confirmation de suppression : un invité ou plusieurs. */
function deleteTexts(guests: readonly EventGuest[]) {
  const withParty = guests.some((g) => g.companions + g.children > 0);
  if (guests.length <= 1) {
    const guest = guests[0];
    return {
      title: 'Supprimer l’invité ?',
      description: (
        <>
          Veux-tu vraiment retirer{' '}
          <strong className="text-foreground">« {guest && guestFullName(guest)} »</strong> de ta
          liste ?
        </>
      ),
      note: withParty
        ? 'Ses accompagnants et ses enfants ne seront plus comptés non plus.'
        : undefined,
      confirmLabel: 'Supprimer',
    };
  }
  return {
    title: `Supprimer ${guests.length} invités ?`,
    description: (
      <>
        <strong className="text-foreground">{namesList(guests.map(guestFullName))}</strong> seront
        retirés de ta liste{withParty && ', avec leurs accompagnants et leurs enfants'}.
      </>
    ),
    note: 'Astuce : exporte la sélection avant, si tu veux garder une trace.',
    confirmLabel: `Supprimer les ${guests.length}`,
  };
}
