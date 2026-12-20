import {
  ApiError,
  EVENT_GUEST_STATUS_LABELS,
  eventGuestsCsvFileName,
  eventGuestsToCsv,
  guestFullName,
  summarizeEventGuests,
  useAddEventGuest,
  useDeleteEventGuests,
  useSetEventGuestsStatus,
  useUpdateEventGuest,
  type EventGuest,
  type EventGuestInput,
  type EventGuestStatus,
  type PlannedEvent,
} from '@afro/common';
import { useMemo, useRef, useState } from 'react';
import { downloadCsv } from '@/lib/downloadCsv';
import { toast } from '@/stores/toasts';
import { plural } from '../../lib/eventDisplay';
import {
  NO_GUEST_FILTERS,
  filterGuests,
  guestGroups,
  guestsPage,
  namesList,
  pageCount,
  sortGuests,
  type GuestFilters,
  type GuestSort,
} from '../../lib/guestList';

/** Sur téléphone, les cartes arrivent par paquets de 30 (« Voir plus »). */
export const PHONE_PAGE_SIZE = 30;

/**
 * L'état et les actions de l'onglet « Invités » (filtres, tri, pages, sélection, fenêtres, appels au serveur),
 * partagés par la vue téléphone (`GuestsPhoneView`) et la vue ordinateur (`GuestsDesktopView`).
 */
export function useGuestsView(event: PlannedEvent, guests: EventGuest[]) {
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

  return {
    filters,
    sort,
    setSort,
    setPage,
    setEditing,
    deleting,
    deleteOpen,
    setDeleteOpen,
    selection,
    setSelection,
    importOpen,
    setImportOpen,
    importKey,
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
    panelRef,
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
    sheetGuest,
    openImport,
    stopSelecting,
    changeFilters,
    toggle,
    togglePage,
    exportCsv,
    changeSelectedStatus,
    startEdit,
    changeStatus,
    addGuest,
    updateGuest,
    askDelete,
    confirmDelete,
  };
}

export type GuestsViewState = ReturnType<typeof useGuestsView>;
