import {
  toIsoDate,
  useBookings,
  useClientGettingStarted,
  useUnreadCount,
  type QuoteRequestSummary,
} from '@afro/common';
import { CalendarCheck, FileText, MessageCircle } from 'lucide-react';
import { upcomingBookings } from '@/features/bookings/lib/upcomingBookings';
import { requestTab } from '@/features/quote-requests/lib/requestStatus';
import { GettingStartedCard } from '@/features/tutorial/components/GettingStartedCard';
import {
  hideGettingStarted,
  useGettingStartedPending,
} from '@/features/tutorial/lib/gettingStartedSession';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';
import { DashboardStats } from './DashboardStats';
import { WelcomeBanner } from './WelcomeBanner';

/**
 * Le haut du tableau de bord client (C2) : la bannière « Bonjour … » et les 3 chiffres.
 * Aucune donnée en dur : demandes (déjà chargées par la page), réservations (`useBookings`)
 * et messages non lus (`useUnreadCount`, le même chiffre que la pastille de l'onglet Messages).
 * Compte neuf : la carte « Premiers pas » (25/12/2026) à la place des trois zéros ; les chiffres arrivent avec la
 * première demande, réservation ou réponse.
 */
export function ClientDashboardSummary({
  requests,
}: {
  /** Les demandes du client, `undefined` pendant le chargement. */
  requests: QuoteRequestSummary[] | undefined;
}) {
  const firstName = useSessionStore((state) => state.user?.firstName);
  const bookings = useBookings('client');
  const unread = useUnreadCount('client');

  const openRequests = requests?.filter((s) => requestTab(s.request.status) === 'open').length;
  const upcoming = bookings.data
    ? upcomingBookings(bookings.data, toIsoDate(new Date())).length
    : undefined;

  const gettingStarted = useClientGettingStarted({
    pending: useGettingStartedPending(),
    hide: hideGettingStarted,
    requestCount: requests?.length,
    hasFavorite: useFavoritesStore((state) => state.ids.length > 0),
  });
  const showStats = !gettingStarted.visible || !!openRequests || !!upcoming || !!unread;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <WelcomeBanner firstName={firstName} />
      {gettingStarted.visible && (
        <GettingStartedCard
          title="4 étapes pour bien démarrer"
          steps={gettingStarted.steps}
          onDismiss={gettingStarted.dismiss}
        />
      )}
      {showStats && (
        <DashboardStats
          stats={[
            {
              icon: FileText,
              value: openRequests,
              label: 'Demandes en cours',
              to: '/espace/demandes?onglet=open',
            },
            {
              icon: CalendarCheck,
              value: upcoming,
              label: 'Réservations à venir',
              to: '/espace/reservations',
            },
            {
              icon: MessageCircle,
              value: unread,
              label: 'Messages non lus',
              to: '/espace/messages',
            },
          ]}
        />
      )}
    </div>
  );
}
