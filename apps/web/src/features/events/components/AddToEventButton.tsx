import { ApiError, useAddEventProvider, useEvents } from '@afro/common';
import { CalendarPlus, Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthModalStore } from '@/stores/authModal';
import { useSessionStore } from '@/stores/session';
import { toast } from '@/stores/toasts';
import { clearDraft } from '../lib/eventDraft';
import { EVENT_TYPE_PHOTOS, OPENED_FROM_PAGE, formatEventDay, plural } from '../lib/eventDisplay';
import { useEventSearchContext } from '../lib/useEventSearchContext';
import { AddToEventCardButton } from './AddToEventCardButton';

/** La taille des boutons de la colonne « Parlons de votre événement » (« Envoyer une demande », « Afficher le numéro »). */
const buttonSizeClass = 'h-12 w-full text-base font-semibold has-[>svg]:px-6';
/** Même style que « Afficher le numéro » : contour bordeaux léger, texte bordeaux, pilule. */
const buttonClass = `${buttonSizeClass} border-primary/30 bg-card text-primary`;

/**
 * « Ajouter à un événement » (fiche prestataire) : une fenêtre liste mes événements, avec
 * « Ajouter » ou « Ajouté », et « Nouvel événement » (formulaire, puis retour sur la fiche).
 * Visiteur non connecté : le bouton mène à la connexion, puis revient sur la fiche.
 *
 * Fiche ouverte depuis la recherche « pour un événement » (`?evenement=`) : « Ajouter à <événement> » en un
 * clic, et un lien « Autre événement… » qui ouvre la fenêtre.
 */
export function AddToEventButton({
  providerId,
  providerName,
}: {
  providerId: string;
  providerName: string;
}) {
  const user = useSessionStore((state) => state.user);
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const events = useEvents({ enabled: open && !!user });
  const add = useAddEventProvider();
  const context = useEventSearchContext();

  if (!user) {
    return (
      <Button asChild variant="outline" size="lg" className={buttonClass}>
        <Link
          to={`/connexion?retour=${encodeURIComponent(pathname)}`}
          onClick={(event) => {
            // La même modal de connexion que partout ailleurs : on reste sur la fiche.
            event.preventDefault();
            openAuthModal({ returnFocusTo: event.currentTarget });
          }}
        >
          <CalendarPlus aria-hidden />
          Ajouter à un événement
        </Link>
      </Button>
    );
  }

  const newEventUrl = `/evenements/nouveau?prestataire=${encodeURIComponent(providerId)}&retour=${encodeURIComponent(pathname)}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {context ? (
        <div className="flex flex-col items-center gap-1">
          <AddToEventCardButton
            details={context}
            provider={{ id: providerId, displayName: providerName }}
            label={`Ajouter à ${context.event.name}`}
            addedLabel={`Ajouté à ${context.event.name}`}
            variant="outline"
            className={buttonSizeClass}
          />
          <DialogTrigger asChild>
            <button
              type="button"
              className="min-h-11 rounded-md px-2 text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              Autre événement…
            </button>
          </DialogTrigger>
        </div>
      ) : (
        <DialogTrigger asChild>
          <Button variant="outline" size="lg" className={buttonClass}>
            <CalendarPlus aria-hidden />
            Ajouter à un événement
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-lg gap-5 rounded-2xl p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">
            Ajouter à un événement
          </DialogTitle>
          <DialogDescription>
            Choisissez l’événement auquel ajouter{' '}
            <strong className="text-foreground">« {providerName} »</strong>.
          </DialogDescription>
        </DialogHeader>
        {events.isPending && (
          <div role="status" aria-label="Chargement" className="flex flex-col gap-2.5">
            <Skeleton className="h-[74px] rounded-xl" />
            <Skeleton className="h-[74px] rounded-xl" />
          </div>
        )}
        {events.isError && (
          <p role="alert" className="text-sm text-destructive">
            Impossible de charger vos événements.
          </p>
        )}
        {events.isSuccess && events.data.length === 0 && (
          <p className="text-muted-foreground">Vous n’avez pas encore d’événement.</p>
        )}
        {events.isSuccess && events.data.length > 0 && (
          <ul
            aria-label="Mes événements"
            className="flex max-h-[50dvh] flex-col gap-2.5 overflow-y-auto"
          >
            {events.data.map(({ event, providerIds }) => {
              const already = providerIds.includes(providerId);
              return (
                <li key={event.id} className="flex items-center gap-3.5 rounded-xl border p-3">
                  <img
                    src={EVENT_TYPE_PHOTOS[event.type]}
                    alt=""
                    className="h-[52px] w-16 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{event.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {formatEventDay(event.date)} · {event.city} ·{' '}
                      {plural(providerIds.length, 'prestataire')}
                    </span>
                  </span>
                  {already ? (
                    <Button
                      size="sm"
                      disabled
                      className="h-9 bg-success-muted text-success opacity-100 has-[>svg]:px-3"
                    >
                      <Check aria-hidden />
                      Ajouté
                    </Button>
                  ) : (
                    <Button
                      variant="cta"
                      size="sm"
                      className="h-9 px-4"
                      disabled={add.isPending}
                      aria-label={`Ajouter à ${event.name}`}
                      onClick={() =>
                        add.mutate(
                          { eventId: event.id, providerId },
                          {
                            onSuccess: () => {
                              setOpen(false);
                              toast({
                                title: 'Prestataire ajouté',
                                description: `« ${providerName} » a été ajouté à « ${event.name} ».`,
                              });
                            },
                            onError: (error) =>
                              toast({
                                tone: 'info',
                                title: 'Ajout impossible',
                                description: error instanceof ApiError ? error.message : undefined,
                              }),
                          },
                        )
                      }
                    >
                      Ajouter
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <Button asChild variant="outline" size="lg" className="h-11 w-full has-[>svg]:px-5">
          <Link to={newEventUrl} state={OPENED_FROM_PAGE} onClick={() => clearDraft()}>
            <Plus aria-hidden />
            Nouvel événement
          </Link>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
