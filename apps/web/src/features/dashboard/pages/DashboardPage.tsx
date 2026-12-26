import {
  ApiError,
  profileCompletion,
  useMyProviderProfile,
  useProviderDashboard,
  useProviderGettingStarted,
} from '@afro/common';
import { ChevronRight, ClipboardList, Eye, Rocket, TrendingUp } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { Logo } from '@/components/Logo';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { personInitials } from '@/lib/initials';
import { OpportunitiesBanner } from '@/features/opportunities/components/OpportunitiesBanner';
import { ProfileStatusBanner } from '@/features/provider-onboarding/components/ProfileStatusBanner';
import { GettingStartedCard } from '@/features/tutorial/components/GettingStartedCard';
import {
  hideGettingStarted,
  useGettingStartedPending,
} from '@/features/tutorial/lib/gettingStartedSession';
import { useSessionStore } from '@/stores/session';
import {
  DashboardStats,
  NextDates,
  Panel,
  Performance,
  RecentRequestRow,
} from '../components/DashboardParts';

/**
 * S2 : le tableau de bord du prestataire, refait au sprint 1 de l'espace pro (15/12/2026, maquette
 * `maquette-espace-pro/`, écran 1) : salutation et « Voir ma page », 4 chiffres, demandes récentes,
 * « Complète ta fiche », prochaines dates sur 7 jours et l'activité des 30 derniers jours.
 * Téléphone (sprint T1, 16/12/2026, maquette `maquette-espace-pro/telephone-tableau/`) : en-tête avec le logo et
 * l'avatar, chiffres en 2 × 2, titres au-dessus des cartes, « Voir ma page publique » en pleine largeur et la carte
 * « Booste ta visibilité » en bas (sur ordinateur, elle est dans le menu).
 * Compte neuf : la carte « Premiers pas » prend la place du bandeau « pas encore en ligne » (25/12/2026).
 */
export function DashboardPage({ now = new Date() }: { now?: Date }) {
  const dashboard = useProviderDashboard();
  const myProfile = useMyProviderProfile();
  const gettingStarted = useProviderGettingStarted({
    pending: useGettingStartedPending(),
    hide: hideGettingStarted,
  });
  const user = useSessionStore((state) => state.user);
  const firstName = user?.firstName;
  usePageMeta('Tableau de bord');

  // V2-1a : un prestataire tout neuf n'a pas encore de profil → on commence par le créer, sauf s'il a passé le
  // tutoriel (« Plus tard ») : la carte « Premiers pas » l'y mène, et le reste du tableau de bord attend.
  const noProfile = myProfile.error instanceof ApiError && myProfile.error.status === 404;
  if (noProfile && (!gettingStarted.visible || user?.tutorialPending)) {
    return <Navigate to="/pro/onboarding" replace />;
  }
  const profile = myProfile.data?.profile;
  const published = profile?.status === 'published';

  return (
    <section aria-labelledby="dashboard-title" className="flex flex-col gap-6 max-md:gap-5">
      {/* Téléphone : pas de menu latéral, donc le logo (et l'avatar, qui mène à « Mon compte ») en haut. */}
      <div
        className="-mb-1 flex items-center justify-between md:hidden"
        data-testid="pro-phone-header"
      >
        <div>
          <Logo className="h-7" />
          <span className="mt-1.5 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-extrabold text-primary">
            Espace prestataire
          </span>
        </div>
        <Link
          to="/pro/compte"
          aria-label="Mon compte"
          className="flex size-11 items-center justify-center rounded-full bg-primary text-[15px] font-black text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {personInitials(user?.firstName, user?.lastName)}
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-4 max-md:gap-3">
        <div className="min-w-0 flex-1">
          <h1 id="dashboard-title" className="sr-only">
            Tableau de bord
          </h1>
          <p className="text-[26px] leading-tight font-black md:text-[28px] lg:text-[32px]">
            Bonjour{firstName ? ` ${firstName}` : ''} 👋
          </p>
          <p className="mt-1 text-muted-foreground max-md:text-[15px]">
            Voici l’activité de ton espace prestataire.
          </p>
        </div>
        {published && profile && (
          <Link
            to="/pro/ma-page"
            className="inline-flex items-center gap-2 rounded-xl bg-card px-4 py-2.5 font-extrabold shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring max-md:w-full max-md:justify-center"
          >
            <Eye className="size-4" aria-hidden />
            <span>
              Voir ma page<span className="md:hidden"> publique</span>
            </span>
          </Link>
        )}
      </div>
      {gettingStarted.visible ? (
        <GettingStartedCard
          title="4 étapes avant ta première demande"
          steps={gettingStarted.steps}
          onDismiss={gettingStarted.dismiss}
        />
      ) : (
        <ProfileStatusBanner />
      )}
      <OpportunitiesBanner />

      {!noProfile && dashboard.isPending && (
        <Skeleton className="h-28 rounded-xl" role="status" aria-label="Chargement" />
      )}
      {!noProfile && dashboard.isError && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-destructive">
          Impossible de charger le tableau de bord.
        </p>
      )}
      {dashboard.isSuccess && (
        <>
          <DashboardStats
            pending={dashboard.data.pendingRequestsCount}
            upcoming={dashboard.data.upcomingBookingsCount}
            ratingAverage={dashboard.data.ratingAverage}
            ratingCount={dashboard.data.ratingCount}
            now={now}
          />

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="flex min-w-0 flex-col gap-5">
              <Panel
                id="recent-title"
                title="Demandes récentes"
                link={{ to: '/pro/demandes', label: 'Tout voir' }}
              >
                {dashboard.data.recentRequests.length === 0 ? (
                  <p className="text-muted-foreground">Pas encore de demande.</p>
                ) : (
                  dashboard.data.recentRequests
                    .slice(0, 4)
                    .map((summary) => (
                      <RecentRequestRow key={summary.request.id} summary={summary} />
                    ))
                )}
              </Panel>
              {myProfile.data && <CompleteProfileCard details={myProfile.data} />}
            </div>
            <div className="flex flex-col gap-5">
              <Panel
                id="upcoming-title"
                title="Prochaines dates"
                link={{ to: '/pro/agenda', label: 'Agenda' }}
              >
                <NextDates bookings={dashboard.data.upcomingBookings} now={now} />
              </Panel>
              <Panel id="performance-title" title="Tes performances" badge="30 derniers jours">
                <p className="-mt-2 mb-3 text-sm text-muted-foreground max-md:hidden">
                  30 derniers jours
                </p>
                <Performance now={now} responseTimeHours={profile?.responseTimeHours} />
              </Panel>
            </div>
          </div>
          <PhonePromo />
        </>
      )}
    </section>
  );
}

/**
 * Téléphone seulement : la carte « Booste ta visibilité » (la mise en avant payante, prévue après le lancement),
 * qui est en bas du menu latéral sur ordinateur.
 */
function PhonePromo() {
  return (
    <div
      data-testid="pro-phone-promo"
      className="rounded-[20px] bg-cover bg-center p-4.5 text-white md:hidden"
      style={{
        backgroundImage:
          'linear-gradient(100deg, rgb(60 40 30 / 0.97) 35%, rgb(60 40 30 / 0.35)), url(/images/hero/soiree.webp)',
      }}
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-white/15 text-accent">
        <TrendingUp className="size-4" aria-hidden />
      </span>
      <p className="mt-1.5 text-lg font-black">Booste ta visibilité</p>
      <p className="mt-0.5 max-w-60 text-[13.5px] leading-snug text-sidebar-foreground">
        Apparais en tête des recherches de ta catégorie.
      </p>
      <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3 py-1.5 text-[13px] font-extrabold">
        <Rocket className="size-4" aria-hidden />
        Bientôt disponible
      </span>
    </div>
  );
}

/** « Complète ta fiche » : le pourcentage et ce qu'il reste à faire ; masqué à 100 %. */
function CompleteProfileCard({
  details,
}: {
  details: NonNullable<ReturnType<typeof useMyProviderProfile>['data']>;
}) {
  const { percent, tips } = profileCompletion(details.profile, details.media, details.offerings);
  if (percent >= 100) return null;
  return (
    <Link
      to="/pro/profil"
      data-testid="complete-profile"
      className="group relative flex items-center gap-4 overflow-hidden rounded-[20px] bg-[#fbeedd] p-5 outline-none max-md:gap-3 max-md:p-3.5 focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-ochre text-white max-md:size-11">
        <ClipboardList className="size-6" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-black max-md:text-base">
          Complète ta fiche : {percent} %
        </span>
        <span className="mt-0.5 block text-sm text-muted-foreground max-md:text-[13px]">
          Une fiche complète reçoit plus de demandes.
          <span className="max-md:hidden"> Il te reste :</span>
        </span>
        <span className="mt-2.5 flex flex-wrap items-center gap-2">
          <span
            className="h-2.5 w-full max-w-64 overflow-hidden rounded-full bg-white"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Fiche complétée"
          >
            <span className="block h-full rounded-full bg-ochre" style={{ width: `${percent}%` }} />
          </span>
          {tips.slice(0, 3).map((tip) => (
            <span
              key={tip.id}
              className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-muted-foreground max-md:hidden"
            >
              {tip.label}
            </span>
          ))}
        </span>
      </span>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white shadow-card transition-transform max-md:size-9 group-hover:translate-x-0.5 motion-reduce:transition-none">
        <ChevronRight className="size-5" aria-hidden />
      </span>
    </Link>
  );
}
