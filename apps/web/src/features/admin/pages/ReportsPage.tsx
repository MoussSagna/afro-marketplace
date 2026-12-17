import {
  ApiError,
  REPORT_REASON_LABELS,
  REPORT_STATUS_LABELS,
  formatDateTime,
  useAdminReports,
  useResolveReport,
  type AdminReport,
  type ReportStatus,
} from '@afro/common';
import {
  CircleCheck,
  Flag,
  Image,
  MessageSquare,
  Star,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminFeedback, StatusPill } from '../components/AdminTable';
import { AdminTabs } from '../components/AdminTabs';
import { ReasonDialog } from '../components/ReasonDialog';

const TARGET_LABELS: Record<AdminReport['targetType'], string> = {
  review: 'Avis',
  message: 'Message',
  provider: 'Profil',
  media: 'Photo',
  user: 'Compte',
};

const TARGET_ICONS: Record<AdminReport['targetType'], LucideIcon> = {
  review: Star,
  message: MessageSquare,
  provider: Store,
  media: Image,
  user: UserRound,
};

/** Les onglets, dans l'ordre (`all` : tous). */
const TABS: { value: ReportStatus | 'all'; label: string }[] = [
  { value: 'open', label: 'À traiter' },
  { value: 'resolved', label: 'Traités' },
  { value: 'dismissed', label: 'Classés sans suite' },
  { value: 'all', label: 'Tous' },
];

/** Le lien « Contenu » de chaque type de contenu. */
const CONTENT_LINK_LABELS: Record<AdminReport['targetType'], string> = {
  review: 'Voir l’avis sur la fiche',
  message: '',
  provider: 'Voir le dossier',
  media: 'Voir le dossier',
  user: 'Voir la fiche du compte',
};

/** La case « Masquer aussi … » d'un avertissement (pas pour un compte : le masquer, c'est le suspendre). */
const HIDE_ALSO_LABELS: Partial<Record<AdminReport['targetType'], string>> = {
  review: 'Masquer aussi l’avis',
  message: 'Masquer aussi le message',
  provider: 'Dépublier aussi le profil',
  media: 'Retirer aussi la photo',
};

/** « 2 avertissements ». */
const warningsLabel = (count: number) => `${count} avertissement${count > 1 ? 's' : ''}`;

/** A3 : les signalements. Classer sans suite, masquer le contenu, avertir ou suspendre son auteur. */
export function ReportsPage() {
  const [status, setStatus] = useState<ReportStatus | undefined>('open');
  const [feedback, setFeedback] = useState<string | null>(null);
  const reports = useAdminReports(status);
  const { hash } = useLocation();
  usePageMeta('Signalements');
  // Les nombres des onglets : la liste complète, comptée par statut.
  const all = useAdminReports(undefined);
  const counts = all.data && {
    open: all.data.filter((r) => r.status === 'open').length,
    resolved: all.data.filter((r) => r.status === 'resolved').length,
    dismissed: all.data.filter((r) => r.status === 'dismissed').length,
    all: all.data.length,
  };

  // « Examiner » depuis la vue d'ensemble (`#rep-…`) : on amène la carte à l'écran et on lui
  // donne le focus (contour visible), une fois la liste chargée.
  const loaded = reports.isSuccess;
  useEffect(() => {
    if (!loaded || !hash) return;
    const card = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!card) return;
    card.scrollIntoView?.({ block: 'center' });
    card.focus({ preventScroll: true });
  }, [loaded, hash]);

  return (
    <section aria-labelledby="reports-title" className="flex flex-col gap-6 sm:gap-7">
      <AdminPageHeader
        id="reports-title"
        title="Signalements"
        description="Examinez les contenus signalés et décidez de la suite."
      />
      <AdminTabs
        label="Filtrer par statut"
        tabs={TABS}
        value={status ?? 'all'}
        counts={counts}
        onChange={(next) => {
          setStatus(next === 'all' ? undefined : next);
          setFeedback(null);
        }}
      />
      {feedback && (
        <AdminFeedback>
          <CircleCheck className="size-4 shrink-0" aria-hidden />
          {feedback}
        </AdminFeedback>
      )}
      {reports.isPending && (
        <Skeleton className="h-48 rounded-2xl" role="status" aria-label="Chargement" />
      )}
      {reports.isError && (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
          Impossible de charger les signalements.
        </p>
      )}
      {reports.isSuccess && reports.data.length === 0 && (
        <EmptyState
          icon={Flag}
          title="Aucun signalement"
          description="Rien à traiter ici pour le moment."
        />
      )}
      {reports.isSuccess && reports.data.length > 0 && (
        <ul className="flex flex-col gap-4">
          {reports.data.map((report) => (
            <li key={report.id}>
              <ReportItem report={report} onDone={setFeedback} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReportItem({
  report,
  onDone,
}: {
  report: AdminReport;
  onDone: (message: string) => void;
}) {
  const resolve = useResolveReport(report.id);
  const [hideAlso, setHideAlso] = useState(false);
  const hideAlsoId = useId();
  const { target } = report;
  const hideAlsoLabel = target.hidden ? undefined : HIDE_ALSO_LABELS[report.targetType];
  const isOpen = report.status === 'open';
  const Icon = TARGET_ICONS[report.targetType];
  // `mutateAsync` plutôt que `mutate(…, { onSuccess })` : la carte d'un signalement traité quitte
  // la liste, et un `onSuccess` de `mutate` ne s'exécute plus une fois le composant retiré.
  // L'erreur, elle, s'affiche dans la carte (`resolve.isError`).
  const run = (input: Parameters<typeof resolve.mutateAsync>[0], message: string) =>
    resolve
      .mutateAsync(input)
      .then(() => onDone(message))
      .catch(() => undefined);

  return (
    <article
      id={report.id}
      tabIndex={-1}
      aria-label={`Signalement : ${target.label}`}
      className="flex scroll-mt-28 flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card outline-none focus:ring-[3px] focus:ring-ochre/70 sm:p-5"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary sm:size-12"
        >
          <Icon className="size-5 sm:size-6" strokeWidth={1.6} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex flex-wrap items-center gap-2">
              <StatusPill>{TARGET_LABELS[report.targetType]}</StatusPill>
              {target.hidden && <StatusPill tone="danger">Déjà masqué</StatusPill>}
            </p>
            <StatusPill tone={isOpen ? 'terra' : 'neutral'}>
              {REPORT_STATUS_LABELS[report.status]}
            </StatusPill>
          </div>
          <h2 className="font-sans text-base font-semibold sm:text-[17px]">{target.label}</h2>
          <p className="text-sm text-muted-foreground">
            {REPORT_REASON_LABELS[report.reason]} · signalé par{' '}
            <Link
              to={`/admin/utilisateurs/${report.reporter.id}`}
              className="font-semibold text-primary underline underline-offset-2"
            >
              {report.reporter.firstName} {report.reporter.lastNameInitial}
            </Link>{' '}
            le {formatDateTime(report.createdAt)}
          </p>
        </div>
      </div>
      {(target.excerpt || report.details) && (
        <div className="flex flex-col gap-3 sm:pl-16">
          {target.excerpt && (
            <blockquote
              className={cn(
                'rounded-r-lg border-l-[3px] border-ochre bg-muted/50 py-2 pr-3 pl-3 text-sm',
                target.hidden && 'text-muted-foreground',
              )}
            >
              {target.excerpt}
            </blockquote>
          )}
          {report.details && (
            <p className="text-sm">
              <span className="text-muted-foreground">Précision : </span>« {report.details} »
            </p>
          )}
        </div>
      )}
      {(target.href || target.ownerId) && (
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm sm:pl-16">
          {target.href && (
            <span>
              <span className="text-muted-foreground">Contenu : </span>
              <Link
                to={target.href}
                className="font-semibold text-primary underline underline-offset-2"
              >
                {CONTENT_LINK_LABELS[report.targetType]}
              </Link>
            </span>
          )}
          {target.ownerId && (
            <span>
              <span className="text-muted-foreground">Auteur : </span>
              <Link
                to={`/admin/utilisateurs/${target.ownerId}`}
                className="font-semibold text-primary underline underline-offset-2"
              >
                {target.ownerName ?? 'Voir sa fiche'}
                {!!target.ownerWarnings && ` · ${warningsLabel(target.ownerWarnings)}`}
              </Link>
            </span>
          )}
        </p>
      )}
      {resolve.isError && (
        <p role="alert" className="text-sm text-destructive sm:pl-16">
          {resolve.error instanceof ApiError ? resolve.error.message : 'L’action a échoué.'}
        </p>
      )}
      {isOpen && (
        <div className="flex flex-wrap gap-2 border-t pt-4 sm:pl-16">
          <Button
            size="sm"
            variant="outline"
            className="h-10"
            disabled={resolve.isPending}
            onClick={() => void run({ outcome: 'dismiss' }, 'Signalement classé sans suite.')}
          >
            Classer sans suite
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-10"
            disabled={resolve.isPending || target.hidden}
            onClick={() =>
              void run({ outcome: 'hide_content' }, 'Contenu masqué : le signalement est traité.')
            }
          >
            Masquer le contenu
          </Button>
          {target.ownerId && (
            <ReasonDialog
              trigger={
                <Button size="sm" variant="outline" className="h-10" disabled={resolve.isPending}>
                  Avertir l’auteur…
                </Button>
              }
              title={`Avertir ${target.ownerName ?? 'l’auteur'}`}
              description="Ce message s’affichera à sa prochaine visite. L’avertissement est inscrit au journal et sur sa fiche."
              fieldLabel="Message"
              confirmLabel="Envoyer l’avertissement"
              minLength={10}
              onConfirm={(note) =>
                resolve
                  .mutateAsync({ outcome: 'warn_user', note, hideContent: hideAlso })
                  .then(() => onDone('Avertissement envoyé : le signalement est traité.'))
              }
              afterField={
                hideAlsoLabel && (
                  <div className="flex items-center gap-2.5">
                    <input
                      id={hideAlsoId}
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={hideAlso}
                      onChange={(event) => setHideAlso(event.target.checked)}
                    />
                    <label htmlFor={hideAlsoId} className="text-sm">
                      {hideAlsoLabel}
                    </label>
                  </div>
                )
              }
            />
          )}
          {target.ownerId && (
            <ReasonDialog
              trigger={
                <Button
                  size="sm"
                  variant="outline"
                  className="h-10 border-destructive/40 text-destructive hover:text-destructive sm:ml-auto"
                  disabled={resolve.isPending}
                >
                  Suspendre le compte…
                </Button>
              }
              title={`Suspendre le compte de ${target.ownerName ?? 'cette personne'} ?`}
              description="Ce qui va se passer :"
              confirmLabel="Oui, suspendre le compte"
              minLength={10}
              destructive
              onConfirm={(note) =>
                resolve
                  .mutateAsync({ outcome: 'suspend_user', note })
                  .then(() => onDone('Compte suspendu : le signalement est traité.'))
              }
            >
              <ul className="list-disc space-y-1 pl-5 text-sm">
                <li>la personne ne pourra plus se connecter ;</li>
                <li>son profil prestataire, si elle en a un, sort de la recherche ;</li>
                <li>vous pourrez la réactiver depuis sa fiche.</li>
              </ul>
            </ReasonDialog>
          )}
        </div>
      )}
    </article>
  );
}
