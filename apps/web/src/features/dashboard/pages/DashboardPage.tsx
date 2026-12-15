import {
  ApiError,
  profileCompletion,
  useMyProviderProfile,
  useProviderDashboard,
} from '@afro/common';
import { ChevronRight, ClipboardList, Eye } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ProfileStatusBanner } from '@/features/provider-onboarding/components/ProfileStatusBanner';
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
 */
export function DashboardPage({ now = new Date() }: { now?: Date }) {
  const dashboard = useProviderDashboard();
  const myProfile = useMyProviderProfile();
  const firstName = useSessionStore((state) => state.user?.firstName);
  usePageMeta('Tableau de bord');

  // V2-1a : un prestataire tout neuf n'a pas encore de profil → on commence par le créer.
  if (myProfile.error instanceof ApiError && myProfile.error.status === 404) {
    return <Navigate to="/pro/onboarding" replace />;
  }
  const profile = myProfile.data?.profile;
  const published = profile?.status === 'published';

  return (
    <section aria-labelledby="dashboard-title" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 id="dashboard-title" className="sr-only">
            Tableau de bord
          </h1>
          <p className="text-[28px] leading-tight font-black lg:text-[32px]">
            Bonjour{firstName ? ` ${firstName}` : ''} 👋
          </p>
          <p className="mt-1 text-muted-foreground">Voici l’activité de ton espace prestataire.</p>
        </div>
        {published && profile && (
          <Link
            to={`/prestataires/${profile.slug}`}
            className="inline-flex items-center gap-2 rounded-xl bg-card px-4 py-2.5 font-extrabold shadow-[inset_0_0_0_1.5px_var(--color-border)] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <Eye className="size-4" aria-hidden />
            Voir ma page
          </Link>
        )}
      </div>
      <ProfileStatusBanner />

      {dashboard.isPending && (
        <Skeleton className="h-28 rounded-xl" role="status" aria-label="Chargement" />
      )}
      {dashboard.isError && (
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
              <Panel id="performance-title" title="Tes performances">
                <p className="-mt-2 mb-3 text-sm text-muted-foreground">30 derniers jours</p>
                <Performance now={now} responseTimeHours={profile?.responseTimeHours} />
              </Panel>
            </div>
          </div>
        </>
      )}
    </section>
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
      className="group relative flex items-center gap-4 overflow-hidden rounded-[20px] bg-[#fbeedd] p-5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-ochre text-white">
        <ClipboardList className="size-6" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-black">Complète ta fiche : {percent} %</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">
          Une fiche complète reçoit plus de demandes. Il te reste :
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
              className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold whitespace-nowrap text-muted-foreground"
            >
              {tip.label}
            </span>
          ))}
        </span>
      </span>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white shadow-card transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
        <ChevronRight className="size-5" aria-hidden />
      </span>
    </Link>
  );
}
