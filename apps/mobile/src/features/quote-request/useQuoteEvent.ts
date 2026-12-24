import {
  addDays,
  canRequestEventQuote,
  useEvent,
  useEvents,
  useUnavailableDates,
} from '@afro/common';
import { useMemo, useState } from 'react';
import { tomorrowIso } from '@/lib/dates';

/** « Sans événement » dans la liste des choix (les champs à remplir s'affichent alors). */
export const NO_EVENT = 'aucun';

/**
 * Pour quel événement part la demande (mêmes règles que le site) : celui de l'adresse (`?evenement=`), sinon un
 * des événements à venir (le plus proche présélectionné), sinon aucun. Dit aussi si le prestataire est libre
 * ce jour-là et si une demande est déjà en cours ; le serveur revérifie à l'envoi.
 */
export function useQuoteEvent(providerId: string, askedEventId: string) {
  const tomorrow = tomorrowIso();
  const lastDay = addDays(tomorrow, 365);
  const unavailable = useUnavailableDates(providerId, { from: tomorrow, to: lastDay });
  const takenDates = useMemo(() => new Set(unavailable.data ?? []), [unavailable.data]);

  const asked = useEvent(askedEventId);
  const fixed =
    asked.data && !asked.data.event.deletedAt && asked.data.event.date >= tomorrow
      ? asked.data
      : undefined;
  const waitingForAsked = askedEventId !== '' && asked.isPending;
  const events = useEvents({ enabled: !fixed && !waitingForAsked });
  const upcoming = useMemo(
    () =>
      (events.data ?? [])
        .filter(({ event }) => !event.deletedAt && event.date >= tomorrow)
        .sort((a, b) => a.event.date.localeCompare(b.event.date)),
    [events.data, tomorrow],
  );

  const [picked, setPicked] = useState<string>();
  const choice = fixed?.event.id ?? picked ?? upcoming[0]?.event.id ?? NO_EVENT;
  const chosen = useEvent(!fixed && choice !== NO_EVENT ? choice : '');
  const details = fixed ?? (choice !== NO_EVENT ? chosen.data : undefined);
  const event = details?.event;

  const link = details?.providers.find((entry) => entry.provider.id === providerId);
  const pendingRequest =
    link && !canRequestEventQuote(link.status) ? { id: link.link.quoteRequestId } : undefined;
  // Au-delà d'un an, les jours pris ne sont pas chargés : on ne promet rien.
  const taken =
    event && unavailable.isSuccess && event.date <= lastDay
      ? takenDates.has(event.date)
      : undefined;

  return {
    /** Venu d'un événement : pas de choix à faire. */
    isFixed: fixed !== undefined,
    upcoming,
    choice,
    pick: setPicked,
    event,
    takenDates,
    /** Le prestataire est pris ce jour-là ; `undefined` : pas (encore) connu. */
    taken,
    /** La demande déjà en cours pour cet événement (on ne peut pas en envoyer une deuxième). */
    pendingRequest,
    isPending:
      waitingForAsked ||
      (!fixed && events.isPending) ||
      (choice !== NO_EVENT && !fixed && chosen.isPending),
    isError: !fixed && (events.isError || (choice !== NO_EVENT && chosen.isError)),
    retry: () => void (events.isError ? events.refetch() : chosen.refetch()),
  };
}
