import { useDeleteEvent, useRestoreEvent, type PlannedEvent } from '@afro/common';
import { TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { toast } from '@/stores/toasts';

type DeletableEvent = Pick<PlannedEvent, 'id' | 'name'>;

/**
 * Supprimer un événement, avec confirmation puis « Annuler » dans le message (restauration).
 * Partagé par « Mon événement » (menu « Options ») et « Mes événements » (menu ⋮ d'une carte).
 *
 * `event` : l'événement à supprimer, ou `null` (fenêtre fermée). `onDeleted` : après la suppression
 * (le détail revient à la liste ; la liste n'a rien à faire, la carte disparaît d'elle-même).
 * Une fenêtre de confirmation (`ConfirmDialog`, la convention du site) plutôt qu'un AlertDialog : focus sur
 * « Annuler », Échap et clic à côté ferment.
 */
export function DeleteEventDialog({
  event,
  onOpenChange,
  onDeleted,
}: {
  event: DeletableEvent | null;
  onOpenChange(open: boolean): void;
  onDeleted?(): void;
}) {
  const del = useDeleteEvent();
  const restore = useRestoreEvent();
  // Le dernier événement demandé : la fenêtre garde son nom pendant l'animation de fermeture.
  const [shown, setShown] = useState(event);
  if (event && event !== shown) setShown(event);

  function confirm() {
    if (!event) return;
    const { id, name } = event;
    del.mutate(id, {
      onSuccess: () => {
        onOpenChange(false);
        onDeleted?.();
        toast({
          title: 'Événement supprimé',
          description: 'L’événement a bien été supprimé.',
          action: {
            label: 'Annuler',
            // La page qui a supprimé n'est peut-être plus affichée quand on clique : `mutateAsync` (et non un
            // `onSuccess` de `mutate`, ignoré une fois le composant retiré).
            onClick: () =>
              void restore
                .mutateAsync(id)
                .then(() =>
                  toast({
                    title: 'Événement restauré',
                    description: `« ${name} » et ses prestataires sont de retour.`,
                  }),
                )
                .catch(() =>
                  toast({
                    tone: 'info',
                    title: 'Restauration impossible',
                    description: 'Réessaie dans un instant.',
                  }),
                ),
          },
        });
      },
    });
  }

  return (
    <ConfirmDialog
      open={event !== null}
      onOpenChange={(open) => {
        if (!open) del.reset();
        onOpenChange(open);
      }}
      icon={TriangleAlert}
      title="Supprimer l’événement ?"
      description={
        <>
          Cette action supprimera <strong className="text-foreground">« {shown?.name} »</strong> et
          ses associations avec les prestataires. Les comptes des prestataires ne sont pas
          supprimés.
        </>
      }
      confirmLabel="Supprimer"
      onConfirm={confirm}
      pending={del.isPending}
      error={del.isError ? 'La suppression a échoué.' : null}
    />
  );
}
