import {
  BOOKING_STATUS_SHORT_LABELS,
  EVENT_TYPE_LABELS,
  PROVIDER_BOOKING_TABS,
  daysUntilLabel,
  formatPrice,
  providerBookingTab,
  sortBookingsForTab,
  toIsoDate,
  useBookings,
  useQuoteRequests,
  type BookingSummary,
  type ProviderBookingTab,
  type QuoteRequestSummary,
} from '@afro/common';
import {
  CalendarCheck,
  CalendarDays,
  Check,
  MapPin,
  MessageCircle,
  ReceiptText,
  SearchX,
  Star,
  UserRound,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PhoneSectionHeader } from '@/components/layout/PhoneSectionHeader';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { eventPhoto } from '@/features/quote-requests/lib/eventPhotos';
import { ProBookingPhoneCard } from '../components/ProBookingPhoneCard';
import { BOOKING_STATUS_TONES } from '../lib/bookingStatusTones';

const TABS: Record<ProviderBookingTab, { slug: string; label: string; empty: string }> = {
  upcoming: { slug: 'a-venir', label: 'À venir', empty: 'Aucune réservation à venir.' },
  past: { slug: 'passees', label: 'Passées', empty: 'Aucune réservation passée.' },
  cancelled: { slug: 'annulees', label: 'Annulées', empty: 'Aucune réservation annulée.' },
};

const tabFromSlug = (slug: string | null): ProviderBookingTab =>
  PROVIDER_BOOKING_TABS.find((tab) => TABS[tab].slug === slug) ?? 'upcoming';

/** « sam. 9 janv. 2027 » */
const shortDate = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * « Réservations » du prestataire (refonte du site, sprint 4, 15/12/2026, écran 5 de la maquette) : les devis
 * acceptés en 3 onglets (à venir, passées, annulées), une carte par réservation (photo, statut, « Dans N jours »,
 * client, date, ville, montant, Message et Détails), et l'encart « Après l'événement ». La demande d'origine
 * donne le type d'événement, la ville et la conversation.
 */
export function ProBookingsPage({ now: fixedNow }: { now?: Date }) {
  usePageMeta('Réservations');
  const [now] = useState(() => fixedNow ?? new Date());
  const today = toIsoDate(now);
  const bookings = useBookings('provider');
  const requests = useQuoteRequests('provider');
  const [searchParams, setSearchParams] = useSearchParams();
  const current = tabFromSlug(searchParams.get('onglet'));
  // Téléphone (sprint T4) : pas de titre, pastilles collées en haut, cartes compactes.
  const isPhone = useIsPhone();

  const requestById = useMemo(
    () => new Map((requests.data ?? []).map((s) => [s.request.id, s])),
    [requests.data],
  );
  const byTab = useMemo(() => {
    const groups: Record<ProviderBookingTab, BookingSummary[]> = {
      upcoming: [],
      past: [],
      cancelled: [],
    };
    for (const summary of bookings.data ?? []) {
      groups[providerBookingTab(summary.booking, today)].push(summary);
    }
    return groups;
  }, [bookings.data, today]);
  const reviewed = byTab.past.filter((s) => s.review).length;

  return (
    <section aria-labelledby="bookings-title" className="flex flex-col gap-6">
      <header className={cn('flex flex-col gap-1', isPhone && 'sr-only')}>
        <h1
          id="bookings-title"
          className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]"
        >
          Réservations
        </h1>
        <p className="text-muted-foreground">
          Les devis acceptés. Le paiement se fait en dehors de Wenzee pour l’instant.
        </p>
      </header>

      {isPhone && !(bookings.isSuccess && bookings.data.length > 0) && (
        <PhoneSectionHeader title="Réservations" backTo="/pro/compte" />
      )}

      {bookings.isPending && (
        <div
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-label="Chargement"
        >
          <Skeleton className="h-72 rounded-[20px]" />
          <Skeleton className="h-72 rounded-[20px]" />
          <Skeleton className="h-72 rounded-[20px]" />
        </div>
      )}
      {bookings.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          Impossible de charger les réservations. Réessaie dans un instant.
        </p>
      )}
      {bookings.isSuccess && bookings.data.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="Pas encore de réservation"
          description="Une réservation est créée quand un client accepte ton devis."
          action={
            <Button asChild className="rounded-full">
              <Link to="/pro/demandes">Voir mes demandes</Link>
            </Button>
          }
        />
      )}

      {bookings.isSuccess && bookings.data.length > 0 && (
        <Tabs
          value={current}
          onValueChange={(value) =>
            setSearchParams({ onglet: TABS[value as ProviderBookingTab].slug }, { replace: true })
          }
          className="gap-5"
        >
          {isPhone ? (
            <div
              data-testid="bookings-phone-header"
              className="sticky top-0 z-20 -mx-4 -mt-6 bg-background px-4 pt-2 pb-3"
            >
              <PhoneSectionHeader title="Réservations" backTo="/pro/compte" className="mb-2" />
              <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <TabsList className="h-auto w-max gap-1.5 bg-transparent p-0">
                  {PROVIDER_BOOKING_TABS.map((tab) => (
                    <TabsTrigger
                      key={tab}
                      value={tab}
                      className="h-9 flex-none gap-1.5 rounded-full border-0 bg-card px-3.5 text-[13.5px] font-extrabold text-foreground shadow-[inset_0_0_0_1.5px_var(--color-border)] data-[state=active]:bg-sidebar data-[state=active]:text-sidebar-foreground data-[state=active]:shadow-none"
                    >
                      {TABS[tab].label}
                      <span
                        className={cn(
                          'min-w-5 rounded-full px-1.5 text-[11px] leading-[18px] font-black',
                          tab === 'upcoming' && byTab[tab].length > 0
                            ? 'bg-accent text-accent-foreground'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {byTab[tab].length}
                      </span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
            </div>
          ) : (
            <TabsList className="h-auto w-full justify-start gap-1 rounded-none border-b bg-transparent p-0">
              {PROVIDER_BOOKING_TABS.map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="relative h-11 flex-none rounded-none border-0 px-3.5 text-[15px] font-semibold text-muted-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-full hover:text-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:after:bg-primary"
                >
                  {TABS[tab].label}
                  <span
                    className={cn(
                      'min-w-6 rounded-full px-1.5 text-xs leading-5 font-bold',
                      tab === 'upcoming' && byTab[tab].length > 0
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-secondary text-muted-foreground',
                    )}
                  >
                    {byTab[tab].length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          )}

          {PROVIDER_BOOKING_TABS.map((tab) => {
            const items = sortBookingsForTab(byTab[tab], tab);
            return (
              <TabsContent key={tab} value={tab} className="flex flex-col gap-5 max-md:gap-3">
                {isPhone && items.length > 0 && (
                  <p className="px-0.5 text-[13px] font-bold text-muted-foreground">
                    {items.length} réservation{items.length > 1 ? 's' : ''} ·{' '}
                    {tab === 'upcoming' ? 'la plus proche d’abord' : 'la plus récente d’abord'}
                  </p>
                )}
                {items.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center">
                    <SearchX className="size-8 text-muted-foreground" aria-hidden />
                    <p className="text-muted-foreground">{TABS[tab].empty}</p>
                  </div>
                ) : isPhone ? (
                  <ul className="flex flex-col gap-2.5">
                    {items.map((summary) => (
                      <li key={summary.booking.id}>
                        <ProBookingPhoneCard
                          summary={summary}
                          request={requestById.get(summary.booking.quoteRequestId)}
                          today={today}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((summary) => (
                      <li key={summary.booking.id}>
                        <BookingTile
                          summary={summary}
                          request={requestById.get(summary.booking.quoteRequestId)}
                          today={today}
                        />
                      </li>
                    ))}
                  </ul>
                )}

                <aside
                  aria-label="Après l’événement"
                  className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-card sm:flex-row sm:items-center max-md:relative max-md:gap-1.5 max-md:p-4 max-md:pl-[68px]"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success-muted text-success max-md:absolute max-md:top-4 max-md:left-4 max-md:size-10">
                    <Star aria-hidden className="size-5" />
                  </span>
                  <div className="flex-1">
                    <p className="font-bold">Après l’événement</p>
                    <p className="text-sm text-muted-foreground">
                      Le client est invité à laisser un avis. Tu pourras y répondre depuis{' '}
                      <Link to="/pro/avis" className="font-semibold text-primary hover:underline">
                        Avis
                      </Link>
                      .
                    </p>
                  </div>
                  <p className="self-start rounded-full bg-secondary px-3 py-1 text-sm font-bold sm:self-center">
                    {byTab.past.length} événement{byTab.past.length > 1 ? 's' : ''} passé
                    {byTab.past.length > 1 ? 's' : ''} · {reviewed} avis reçu
                    {reviewed > 1 ? 's' : ''}
                  </p>
                </aside>
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </section>
  );
}

/** Une réservation : photo d'ambiance, statut, compte à rebours, infos et 2 boutons. */
function BookingTile({
  summary,
  request,
  today,
}: {
  summary: BookingSummary;
  request?: QuoteRequestSummary;
  today: string;
}) {
  const { booking, client } = summary;
  const eventType = request?.request.eventType;
  const title = eventType ? EVENT_TYPE_LABELS[eventType] : 'Événement';
  const photo = eventType
    ? eventPhoto(eventType, '/images/hero/celebration-900.webp')
    : '/images/hero/celebration-900.webp';
  const detailUrl = `/pro/demandes/${booking.quoteRequestId}`;
  const isUpcoming = booking.status !== 'cancelled' && booking.eventDate >= today;

  return (
    <article
      aria-label={`${title}, ${client.firstName} ${client.lastNameInitial}`}
      className="flex h-full flex-col overflow-hidden rounded-[20px] border bg-card shadow-card"
    >
      <div className="relative h-32 bg-secondary">
        <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
        <span
          className={cn(
            'absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
            BOOKING_STATUS_TONES[booking.status],
          )}
        >
          {booking.status !== 'cancelled' && <Check aria-hidden className="size-3.5" />}
          {BOOKING_STATUS_SHORT_LABELS[booking.status]}
        </span>
        {isUpcoming && (
          <span className="absolute top-3 right-3 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-foreground">
            {daysUntilLabel(booking.eventDate, today)}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h2 className="font-sans text-lg font-bold">{title}</h2>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <UserRound aria-hidden className="size-4 shrink-0" />
            {client.firstName} {client.lastNameInitial}
          </li>
          <li className="flex items-center gap-1.5">
            <CalendarDays aria-hidden className="size-4 shrink-0" />
            {shortDate.format(new Date(`${booking.eventDate}T00:00:00Z`))}
          </li>
          {request && (
            <li className="flex items-center gap-1.5">
              <MapPin aria-hidden className="size-4 shrink-0" />
              {request.request.eventCity}
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <ReceiptText aria-hidden className="size-4 shrink-0" />
            Devis {formatPrice(booking.totalAmount)}
          </li>
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-1">
          {request ? (
            <Button asChild variant="secondary" className="rounded-xl font-bold">
              <Link to={`/pro/messages/${request.conversationId}`}>
                <MessageCircle aria-hidden />
                Message
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <Button asChild variant="outline" className="rounded-xl font-bold">
            <Link to={detailUrl}>Détails</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
