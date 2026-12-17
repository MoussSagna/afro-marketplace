import {
  ACCOUNT_TYPE_LABELS,
  ApiError,
  EVENT_TYPE_LABELS,
  MODERATION_ACTION_LABELS,
  PROVIDER_STATUS_LABELS,
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  USER_STATUS_LABELS,
  useAdminUser,
  useSetUserStatus,
  type AdminUserDetails,
  type QuoteRequest,
  type User,
} from '@afro/common';
import {
  ArrowLeft,
  CalendarHeart,
  CircleCheck,
  Flag,
  History,
  IdCard,
  Inbox,
  Mail,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { AdminFeedback, StatusPill } from '../components/AdminTable';
import { ReasonDialog } from '../components/ReasonDialog';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeZone: 'Europe/Paris',
});
/** Une date seule (`2027-02-14`) : lue à midi UTC pour ne pas changer de jour. */
const formatDay = (day: string) => dateFormatter.format(new Date(`${day}T12:00:00Z`));
const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

/** Le statut d'une demande, dans les mots de l'admin (qui voit les deux côtés). */
const REQUEST_STATUS: Record<
  QuoteRequest['status'],
  { label: string; tone: 'neutral' | 'success' | 'warning' | 'danger' }
> = {
  pending: { label: 'En attente', tone: 'warning' },
  quoted: { label: 'Devis envoyé', tone: 'warning' },
  accepted: { label: 'Réservée', tone: 'success' },
  declined: { label: 'Déclinée', tone: 'neutral' },
  expired: { label: 'Expirée', tone: 'neutral' },
  cancelled: { label: 'Annulée', tone: 'neutral' },
};

const AUTH_LABELS: Record<User['authProvider'], string> = {
  email: 'E-mail et mot de passe',
  google: 'Google',
  apple: 'Apple',
};

/**
 * A4 bis (17/12/2026, maquette `topo-admin/maquette-utilisateurs/`) : la fiche d'un compte. 4 chiffres, ses
 * demandes (envoyées, ou reçues pour un prestataire), ses événements, les signalements (faits par lui et contre
 * lui), ses informations, sa fiche prestataire et le journal. Écrire par e-mail, suspendre ou réactiver (avec
 * motif). Sur téléphone, les deux boutons sont dans une barre collée en bas.
 */
export function UserDetailsPage() {
  const { id = '' } = useParams();
  const details = useAdminUser(id);
  usePageMeta(
    details.data ? `${details.data.user.firstName} ${details.data.user.lastName}` : 'Utilisateur',
  );

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/admin/utilisateurs"
        className="flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Utilisateurs
      </Link>
      {details.isPending && (
        <Skeleton className="h-64 rounded-2xl" role="status" aria-label="Chargement" />
      )}
      {details.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          {details.error instanceof ApiError && details.error.status === 404
            ? 'Ce compte n’existe pas.'
            : 'Impossible de charger ce compte.'}
        </p>
      )}
      {details.data && <UserSheet details={details.data} />}
    </div>
  );
}

function UserSheet({ details }: { details: AdminUserDetails }) {
  const { user, provider, activity, reports, history } = details;
  const name = user.lastName === '-' ? user.firstName : `${user.firstName} ${user.lastName}`;
  const initials = `${user.firstName.charAt(0)}${user.lastName.replace(/[^\p{L}]/gu, '').charAt(0)}`;
  const isProvider = provider !== undefined;
  const [feedback, setFeedback] = useState<string | null>(null);
  const setStatus = useSetUserStatus(user.id);
  const active = user.status === 'active';

  const stats: [number, string][] = [
    [activity.quoteRequestCount, isProvider ? 'demandes reçues' : 'demandes envoyées'],
    [activity.bookingCount, 'réservations'],
    isProvider
      ? [reports.against.length, 'signalements reçus']
      : [activity.eventCount, 'événements'],
    [details.reviewCount, isProvider ? 'avis reçus' : 'avis laissés'],
  ];

  const actions = (
    <>
      <Button asChild variant="outline" className="h-11 flex-1 rounded-full md:flex-none">
        <a href={`mailto:${user.email}`}>
          <Mail aria-hidden />
          Écrire par e-mail
        </a>
      </Button>
      {!user.isAdmin && user.status !== 'deleted' && (
        <ReasonDialog
          trigger={
            <Button
              variant="outline"
              className={cn(
                'h-11 flex-1 rounded-full md:flex-none',
                active && 'border-destructive/40 text-destructive hover:text-destructive',
              )}
            >
              {active ? 'Suspendre le compte…' : 'Réactiver le compte…'}
            </Button>
          }
          title={active ? `Suspendre ${name}` : `Réactiver ${name}`}
          description={
            active
              ? 'Le compte ne pourra plus se connecter ; son profil prestataire sortira de la recherche.'
              : 'Le compte pourra de nouveau se connecter ; son profil prestataire revient en ligne.'
          }
          confirmLabel={active ? 'Suspendre le compte' : 'Réactiver le compte'}
          minLength={3}
          destructive={active}
          onConfirm={(note) =>
            setStatus
              .mutateAsync({ status: active ? 'suspended' : 'active', note })
              .then(() => setFeedback(`Compte de ${name} ${active ? 'suspendu' : 'réactivé'}.`))
          }
        />
      )}
    </>
  );

  return (
    <section aria-labelledby="user-title" className="flex flex-col gap-6 max-md:pb-24">
      {feedback && (
        <AdminFeedback>
          <CircleCheck className="size-4 shrink-0" aria-hidden />
          {feedback}
        </AdminFeedback>
      )}
      <header className="flex flex-wrap items-center gap-4 sm:gap-5">
        <Avatar className="size-16 sm:size-20">
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          <AvatarFallback className="bg-secondary text-2xl font-semibold text-primary sm:text-3xl">
            {initials.toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 id="user-title" className="text-[28px] leading-tight font-bold sm:text-4xl">
            {name}
          </h1>
          <p className="mt-2 flex flex-wrap gap-1.5">
            {user.isAdmin ? (
              <StatusPill tone="terra">Admin</StatusPill>
            ) : (
              <StatusPill tone="neutral">{ACCOUNT_TYPE_LABELS[user.accountType]}</StatusPill>
            )}
            <StatusPill tone={active ? 'success' : 'danger'}>
              {USER_STATUS_LABELS[user.status]}
            </StatusPill>
          </p>
        </div>
        <div className="hidden gap-2.5 md:flex">{actions}</div>
      </header>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="En chiffres">
        {stats.map(([value, label]) => (
          <li key={label} className="rounded-2xl border bg-card p-4 shadow-card">
            <span className="block text-2xl font-extrabold">{value}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5 max-xl:order-2">
          <Card icon={Inbox} title={isProvider ? 'Demandes reçues' : 'Demandes envoyées'}>
            {activity.quoteRequests.length === 0 ? (
              <Empty>Aucune demande.</Empty>
            ) : (
              <ul className="divide-y">
                {activity.quoteRequests.map((r) => (
                  <Line
                    key={r.id}
                    title={r.counterpart}
                    detail={[
                      EVENT_TYPE_LABELS[r.eventType],
                      `le ${formatDay(r.eventDate)}`,
                      r.eventCity,
                      r.guestCount ? `${r.guestCount} invités` : null,
                    ]}
                    pill={
                      <StatusPill tone={REQUEST_STATUS[r.status].tone}>
                        {REQUEST_STATUS[r.status].label}
                      </StatusPill>
                    }
                  />
                ))}
              </ul>
            )}
            {activity.quoteRequestCount > activity.quoteRequests.length && (
              <p className="text-sm text-muted-foreground">
                Les {activity.quoteRequests.length} plus récentes sur {activity.quoteRequestCount}.
              </p>
            )}
          </Card>

          {!isProvider && (
            <Card icon={CalendarHeart} title="Événements">
              {activity.events.length === 0 ? (
                <Empty>Aucun événement.</Empty>
              ) : (
                <ul className="divide-y">
                  {activity.events.map((e) => (
                    <Line
                      key={e.id}
                      title={e.name}
                      detail={[
                        formatDay(e.date),
                        e.city,
                        `${e.providerCount} prestataire${e.providerCount > 1 ? 's' : ''}`,
                      ]}
                    />
                  ))}
                </ul>
              )}
            </Card>
          )}

          <Card icon={Flag} title="Signalements">
            <h3 className="text-sm font-semibold text-muted-foreground">Faits par ce compte</h3>
            <ReportList items={reports.filed} />
            <h3 className="text-sm font-semibold text-muted-foreground">Contre ce compte</h3>
            <ReportList items={reports.against} />
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-5 max-xl:order-1">
          <Card icon={IdCard} title="Informations">
            <dl className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-[15px]">
              <dt className="text-muted-foreground">E-mail</dt>
              <dd className="break-all">{user.email}</dd>
              <dt className="text-muted-foreground">Téléphone</dt>
              <dd>{user.phone ?? '—'}</dd>
              <dt className="text-muted-foreground">Ville</dt>
              <dd>{user.city ?? '—'}</dd>
              <dt className="text-muted-foreground">Connexion</dt>
              <dd>{AUTH_LABELS[user.authProvider]}</dd>
              <dt className="text-muted-foreground">Inscription</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </dl>
          </Card>

          {provider && (
            <Card icon={Store} title="Sa fiche prestataire">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{provider.displayName}</p>
                  <p className="text-sm text-muted-foreground">
                    {PROVIDER_STATUS_LABELS[provider.status]}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="h-9 rounded-full">
                  <Link to={`/admin/prestataires/${provider.id}`}>Voir le dossier</Link>
                </Button>
              </div>
            </Card>
          )}

          <Card icon={History} title="Historique de modération">
            {history.length === 0 ? (
              <Empty>Aucune décision pour l’instant.</Empty>
            ) : (
              <ol className="flex flex-col gap-3" aria-label="Historique de modération">
                {history.map((a) => (
                  <li key={a.id} className="flex gap-3 text-sm">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-accent" aria-hidden />
                    <div className="min-w-0">
                      <p>
                        <span className="font-semibold">{MODERATION_ACTION_LABELS[a.action]}</span>{' '}
                        par {a.adminName}
                      </p>
                      <p className="text-muted-foreground">
                        {formatDate(a.createdAt)}
                        {a.note ? ` · « ${a.note} »` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>

      {/* Téléphone : les actions collées en bas de l'écran. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        {actions}
      </div>
    </section>
  );
}

function Card({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-card"
    >
      <h2 id={titleId} className="flex items-center gap-2.5 text-lg font-bold">
        <Icon className="size-5 text-primary" strokeWidth={1.8} aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Line({
  title,
  detail,
  pill,
}: {
  title: string;
  detail: (string | null)[];
  pill?: ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{detail.filter(Boolean).join(' · ')}</p>
      </div>
      {pill}
    </li>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function ReportList({ items }: { items: AdminUserDetails['reports']['filed'] }) {
  if (items.length === 0) return <Empty>Aucun.</Empty>;
  return (
    <ul className="divide-y">
      {items.map((r) => (
        <Line
          key={r.id}
          title={r.label}
          detail={[REPORT_REASON_LABELS[r.reason], formatDate(r.createdAt)]}
          pill={
            <StatusPill tone={r.status === 'open' ? 'warning' : 'neutral'}>
              {REPORT_STATUS_LABELS[r.status]}
            </StatusPill>
          }
        />
      ))}
    </ul>
  );
}
