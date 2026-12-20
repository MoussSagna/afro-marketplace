import { ApiError, guestFullName, type EventGuest, type PlannedEvent } from '@afro/common';
import { FileUp, Info, SearchX, Trash2, UserRoundPlus } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { plural } from '../../lib/eventDisplay';
import { namesList } from '../../lib/guestList';
import { GuestImportDialog } from './GuestImportDialog';
import type { GuestsViewState } from './useGuestsView';

/* Les morceaux communs aux deux vues de l'onglet « Invités » (téléphone et ordinateur). */

/** Rappel : pour l'instant, c'est l'organisateur qui note les réponses. */
export function GuestsInfoNote() {
  return (
    <p className="flex gap-2 rounded-xl bg-muted p-3 text-[13px] leading-snug text-muted-foreground">
      <Info className="mt-px size-4 shrink-0" aria-hidden />
      Pour l’instant, c’est toi qui notes les réponses. L’envoi d’invitations avec un lien de
      réponse arrivera plus tard.
    </p>
  );
}

/** La liste vide : ajouter ses invités ou importer un fichier. */
export function GuestsEmptyState({
  plannedCount,
  onImport,
}: {
  plannedCount: number;
  onImport(): void;
}) {
  const isPhone = useIsPhone();
  return (
    <section className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-14 text-center shadow-card">
      <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-muted text-primary">
        <UserRoundPlus className="size-8" aria-hidden />
      </span>
      <h2 className="font-sans text-xl font-black">Ta liste d’invités est vide</h2>
      <p className="max-w-md text-muted-foreground">
        Ajoute tes invités {isPhone ? 'un par un' : 'avec le formulaire'} ou importe une liste
        (Excel, Google Sheets) : tu suivras ici qui vient et combien de personnes attendre.
      </p>
      <Button variant="outline" className="h-11 rounded-full px-5 font-bold" onClick={onImport}>
        <FileUp aria-hidden />
        Importer un fichier CSV
      </Button>
      <p className="text-sm text-muted-foreground">
        {plural(plannedCount, 'invité')} prévus à la création de l’événement
      </p>
    </section>
  );
}

/** Aucun invité ne correspond à la recherche ou aux filtres. */
export function GuestsNoMatch({ onClear }: { onClear(): void }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <SearchX className="size-8 text-primary" aria-hidden />
      <h3 className="text-lg font-black">Aucun invité ne correspond</h3>
      <Button variant="link" className="font-bold" onClick={onClear}>
        Effacer la recherche et les filtres
      </Button>
    </div>
  );
}

/** La fenêtre d'import CSV et la confirmation de suppression. */
export function GuestsDialogs({
  event,
  guests,
  view,
}: {
  event: PlannedEvent;
  guests: EventGuest[];
  view: GuestsViewState;
}) {
  const {
    deleting,
    deleteOpen,
    setDeleteOpen,
    importOpen,
    setImportOpen,
    importKey,
    remove,
    confirmDelete,
  } = view;
  return (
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
}

/** Le chargement : la forme de l'onglet (indicateurs, liste, panneau). */
export function GuestsSkeleton() {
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
