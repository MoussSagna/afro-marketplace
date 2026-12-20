import {
  ApiError,
  EVENT_GUEST_STATUS_LABELS,
  eventGuestCsvTemplate,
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
  type EventGuestInput,
  type EventGuestStatus,
  type PlannedEvent,
} from '@afro/common';
import {
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Download,
  FileUp,
  Info,
  Plus,
  Pencil,
  RefreshCw,
  SearchX,
  Trash2,
  UserPlus,
  UserRoundPlus,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { formatInstantDayMonth } from '@/lib/dates';
import { downloadCsv } from '@/lib/downloadCsv';
import { cn } from '@/lib/utils';
import { toast } from '@/stores/toasts';
import { plural } from '../../lib/eventDisplay';
import {
  NO_GUEST_FILTERS,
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
import { GuestCards } from './GuestCards';
import { GuestForm } from './GuestForm';
import { GuestImportDialog } from './GuestImportDialog';
import {
  GuestFiltersSheet,
  GuestFormSheet,
  GuestImportSheet,
  GuestSheet,
} from './GuestPhoneSheets';
import { GuestBulkStatusMenu } from './GuestStatus';
import { GuestPhoneToolbar } from './GuestPhoneToolbar';
import { GuestStats } from './GuestStats';
import { GuestTable } from './GuestTable';
import { GuestToolbar } from './GuestToolbar';

/**
 * L'onglet « Invités » de « Mon événement » : indicateurs, liste (recherche, filtres, tri, pages) et,
 * à droite, le panneau pour ajouter un invité ou modifier celui qu'on a choisi. Tout se met à jour
 * tout de suite après chaque action (le cache de la liste est mis à jour par les hooks). Cocher des
 * invités fait apparaître la barre d'actions groupées (réponse, export CSV, suppression).
 * Sur téléphone (PR 5a, 5b) : des cartes, la fiche d'un invité et le formulaire dans des panneaux du bas,
 * « Importer » et « Ajouter un invité » fixés en bas de l'écran ; « Sélectionner » met des cases sur les
 * cartes et remplace ces deux boutons par les actions groupées (réponse, export, suppression).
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

/** Un bouton de la barre d'actions groupées du téléphone (fond brun). */
const PHONE_BULK_ACTION =
  'inline-flex h-12 items-center gap-2 rounded-full px-4 text-[15px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 [&_svg]:size-5';

/** Sur téléphone, les cartes arrivent par paquets de 30 (« Voir plus »). */
const PHONE_PAGE_SIZE = 30;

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
  const isPhone = useIsPhone();
  // Téléphone : la fiche ouverte (par son id, pour la garder à jour), le formulaire, le tri et le groupe.
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [form, setForm] = useState<{ open: boolean; guest?: EventGuest }>({ open: false });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [phoneLimit, setPhoneLimit] = useState(PHONE_PAGE_SIZE);
  // Téléphone : la liste en mode sélection (cases sur les cartes, actions groupées en bas), le panneau « Importer ».
  const [selecting, setSelecting] = useState(false);
  const [importSheetOpen, setImportSheetOpen] = useState(false);
  function stopSelecting() {
    setSelecting(false);
    setSelection(new Set());
  }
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
  const sheetGuest = (sheetId && guests.find((g) => g.id === sheetId)) || null;

  // Changer la recherche ou les filtres décoche tout : on n'agit jamais sur des invités qu'on ne voit pas.
  function changeFilters(next: GuestFilters) {
    setFilters(next);
    setPage(1);
    setPhoneLimit(PHONE_PAGE_SIZE);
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

  async function addGuest(input: EventGuestInput) {
    await add.mutateAsync(input);
    toast({
      title: 'Invité ajouté',
      description: `${input.firstName} ${input.lastName} est dans ta liste.`,
    });
  }

  async function updateGuest(guest: EventGuest, input: EventGuestInput) {
    await update.mutateAsync({ guestId: guest.id, input });
    toast({
      title: 'Invité modifié',
      description: `${input.firstName} ${input.lastName} est à jour.`,
    });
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
        if (sheetId && ids.has(sheetId)) setSheetId(null);
        setSelection(new Set([...selection].filter((id) => !ids.has(id))));
        if (ids.size > 1) setSelecting(false);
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

  const infoNote = (
    <p className="flex gap-2 rounded-xl bg-muted p-3 text-[13px] leading-snug text-muted-foreground">
      <Info className="mt-px size-4 shrink-0" aria-hidden />
      Pour l’instant, c’est toi qui notes les réponses. L’envoi d’invitations avec un lien de
      réponse arrivera plus tard.
    </p>
  );

  const emptyState = (
    <section className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-14 text-center shadow-card">
      <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-muted text-primary">
        <UserRoundPlus className="size-8" aria-hidden />
      </span>
      <h2 className="font-sans text-xl font-black">Ta liste d’invités est vide</h2>
      <p className="max-w-md text-muted-foreground">
        Ajoute tes invités {isPhone ? 'un par un' : 'avec le formulaire'} ou importe une liste
        (Excel, Google Sheets) : tu suivras ici qui vient et combien de personnes attendre.
      </p>
      <Button variant="outline" className="h-11 rounded-full px-5 font-bold" onClick={openImport}>
        <FileUp aria-hidden />
        Importer un fichier CSV
      </Button>
      <p className="text-sm text-muted-foreground">
        {plural(event.guestCount, 'invité')} prévus à la création de l’événement
      </p>
    </section>
  );

  const noMatch = (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <SearchX className="size-8 text-primary" aria-hidden />
      <h3 className="text-lg font-black">Aucun invité ne correspond</h3>
      <Button variant="link" className="font-bold" onClick={() => changeFilters(NO_GUEST_FILTERS)}>
        Effacer la recherche et les filtres
      </Button>
    </div>
  );

  const dialogs = (
    <>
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
    </>
  );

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
      <div className="mt-4">{infoNote}</div>
    </aside>
  );

  if (isPhone) {
    const cards = visible.slice(0, phoneLimit);
    return (
      <div className="flex flex-col gap-4">
        {guests.length === 0 ? (
          emptyState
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
                <div className="rounded-[20px] bg-card shadow-card">{noMatch}</div>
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
        {infoNote}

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
        {dialogs}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-4">
        {guests.length === 0 ? (
          emptyState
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
                noMatch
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

      {dialogs}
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
