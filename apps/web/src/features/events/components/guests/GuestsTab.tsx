import { useEventGuests, type EventGuest, type PlannedEvent } from '@afro/common';
import { CloudOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { GuestsDesktopView } from './GuestsDesktopView';
import { GuestsPhoneView } from './GuestsPhoneView';
import { GuestsSkeleton } from './GuestsTabParts';
import { useGuestsView } from './useGuestsView';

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

function GuestsView({ event, guests }: { event: PlannedEvent; guests: EventGuest[] }) {
  const view = useGuestsView(event, guests);
  const isPhone = useIsPhone();
  return isPhone ? (
    <GuestsPhoneView event={event} guests={guests} view={view} />
  ) : (
    <GuestsDesktopView event={event} guests={guests} view={view} />
  );
}
