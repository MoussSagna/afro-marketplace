import {
  ApiError,
  PROPOSAL_SORT_LABELS,
  PROPOSAL_SORT_ORDER,
  formatBudgetSpan,
  sortProposals,
  useCategories,
  useCloseEventNeed,
  useDeclineEventProposal,
  useEvent,
  useEventNeeds,
  useNeedProposals,
  type EventDetails,
  type EventNeedSummary,
  type ProposalSort,
  type ReceivedProposal,
} from '@afro/common';
import { ArrowLeft, Check, CircleCheck, Hourglass, Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { usePhonePageHeader } from '@/components/layout/usePhonePageHeader';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { toast } from '@/stores/toasts';
import { ProposalCard } from '../components/needs/ProposalCard';
import { OPENED_FROM_PAGE, TONE_CLASSES, formatEventDay, plural } from '../lib/eventDisplay';
import { isOpenToday, needDeadlineLabel, needUrl } from '../lib/needDisplay';

/** Un besoin publié et ses propositions (`/evenements/:eventId/besoins/:needId`). */
export function EventNeedPage() {
  const { eventId = '', needId = '' } = useParams();
  const details = useEvent(eventId);
  const needs = useEventNeeds(eventId);
  const need = needs.data?.find((n) => n.id === needId);
  usePageMeta(need?.title ?? 'Mon besoin');

  const failed = details.error ?? needs.error;
  if (failed) {
    if (failed instanceof ApiError && failed.status === 404) return <NotFoundPage />;
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger ce besoin. Réessaie dans un instant.
      </p>
    );
  }
  if (!details.data || !needs.data) {
    return <Skeleton className="h-96 rounded-2xl" role="status" aria-label="Chargement" />;
  }
  return need ? <NeedView details={details.data} need={need} /> : <NotFoundPage />;
}

const NEXT_STEPS = [
  'Tu demandes un devis à ceux qui te plaisent.',
  'Vous échangez dans Messages. Avant ça, personne ne peut t’écrire.',
  'Tu acceptes un devis : ton besoin passe en « Pourvu » et les autres sont prévenus.',
];

function NeedView({ details, need }: { details: EventDetails; need: EventNeedSummary }) {
  const { event, providers } = details;
  const { isPhone, header, titleRef } = usePhonePageHeader({
    title: need.title,
    backTo: `/evenements/${event.id}?onglet=prestataires`,
    backLabel: 'Retour à l’événement',
  });
  const proposals = useNeedProposals(event.id, need.id);
  const categories = useCategories().data ?? [];
  const close = useCloseEventNeed(event.id);
  const decline = useDeclineEventProposal(event.id, need.id);
  const [sort, setSort] = useState<ProposalSort>('recent');
  const [closing, setClosing] = useState(false);
  const [declining, setDeclining] = useState<ReceivedProposal | null>(null);
  const open = isOpenToday(need, event);
  const filled = need.status === 'filled';
  const budget = formatBudgetSpan(need.budgetMin, need.budgetMax);
  const received = proposals.data ?? [];

  return (
    <section aria-labelledby="need-title" className="flex flex-col gap-5">
      {header}
      {!isPhone && (
        <Link
          to={`/evenements/${event.id}?onglet=prestataires`}
          className="flex min-h-11 w-fit items-center gap-1.5 text-[15px] font-extrabold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {event.name}
        </Link>
      )}
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <h1
            ref={titleRef}
            id="need-title"
            className="text-[26px] leading-tight font-bold [overflow-wrap:anywhere] sm:text-[32px]"
          >
            {need.title}
          </h1>
          <p className="mt-1.5 text-[15px] text-muted-foreground">
            {[
              categories.find((c) => c.id === need.categoryId)?.name,
              formatEventDay(event.date),
              event.city,
              budget && `budget ${budget}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold',
            TONE_CLASSES[open || filled ? 'success' : 'closed'],
          )}
        >
          {filled && <CircleCheck className="size-4" aria-hidden />}
          {needDeadlineLabel(need, event)}
        </span>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <h2 className="font-sans text-lg font-extrabold" aria-live="polite">
              {proposals.data ? plural(received.length, 'proposition') : 'Propositions'}
            </h2>
            {received.length > 1 && (
              <NativeSelect
                aria-label="Trier les propositions"
                value={sort}
                onChange={(e) => setSort(e.target.value as ProposalSort)}
                className="h-11 rounded-full pr-9 pl-4 text-[15px] font-bold"
              >
                {PROPOSAL_SORT_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {PROPOSAL_SORT_LABELS[id]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </div>
          {proposals.isPending && (
            <Skeleton className="h-48 rounded-[20px]" role="status" aria-label="Chargement" />
          )}
          {proposals.isError && (
            <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
              Impossible de charger les propositions. Réessaie dans un instant.
            </p>
          )}
          {proposals.isSuccess && received.length === 0 && (
            <EmptyState
              icon={Hourglass}
              title={open ? 'Pas encore de proposition' : 'Aucune proposition'}
              description={
                open
                  ? 'Les prestataires concernés voient ton besoin. Leurs réponses arriveront ici.'
                  : 'Ce besoin ne reçoit plus de propositions.'
              }
            />
          )}
          {received.length > 0 && (
            <ul aria-label="Propositions reçues" className="flex flex-col gap-3.5">
              {sortProposals(received, sort).map((item) => (
                <ProposalCard
                  key={item.proposal.id}
                  received={item}
                  eventId={event.id}
                  entry={providers.find((p) => p.provider.id === item.provider.id)}
                  needFilled={filled}
                  onDecline={() => setDeclining(item)}
                />
              ))}
            </ul>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <section
            aria-labelledby="need-text-title"
            className="rounded-[20px] bg-card p-5 shadow-card"
          >
            <h2 id="need-text-title" className="font-sans text-base font-extrabold">
              Ton besoin
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">
              {need.description}
            </p>
            {budget && !need.showBudget && (
              <p className="mt-2 text-sm text-muted-foreground">
                Ton budget n’est pas montré aux prestataires.
              </p>
            )}
            {need.status === 'open' && (
              <div className="mt-4 flex flex-col gap-2">
                <Button asChild variant="outline" className="h-11 rounded-full font-bold">
                  <Link to={`${needUrl(event.id, need.id)}/modifier`} state={OPENED_FROM_PAGE}>
                    <Pencil aria-hidden />
                    Modifier le besoin
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  className="h-11 rounded-full font-bold text-primary"
                  onClick={() => setClosing(true)}
                >
                  <Check aria-hidden />
                  J’ai trouvé, fermer ce besoin
                </Button>
              </div>
            )}
          </section>
          {open && (
            <section
              aria-labelledby="need-next-title"
              className="rounded-[20px] bg-card p-5 shadow-card"
            >
              <h2 id="need-next-title" className="font-sans text-base font-extrabold">
                Et ensuite ?
              </h2>
              <ol className="mt-3 flex flex-col gap-3">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step} className="flex gap-3 text-[14.5px] leading-snug">
                    <span
                      aria-hidden
                      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-extrabold"
                    >
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </aside>
      </div>

      <ConfirmDialog
        sheetOnPhone
        open={closing}
        onOpenChange={(next) => {
          setClosing(next);
          close.reset();
        }}
        icon={CircleCheck}
        title="Fermer ce besoin ?"
        description="Il ne recevra plus de propositions. Celles déjà reçues restent visibles ici."
        note="Un besoin fermé ne peut pas être rouvert."
        confirmLabel="Fermer le besoin"
        pending={close.isPending}
        error={errorText(close.error)}
        onConfirm={() =>
          close.mutate(need.id, {
            onSuccess: () => {
              setClosing(false);
              toast({ title: 'Besoin fermé' });
            },
          })
        }
      />
      <ConfirmDialog
        sheetOnPhone
        open={!!declining}
        onOpenChange={(next) => {
          if (!next) setDeclining(null);
          decline.reset();
        }}
        icon={X}
        title="Décliner la proposition ?"
        description={
          <>
            La proposition de{' '}
            <strong className="text-foreground">« {declining?.provider.displayName} »</strong> sera
            retirée de ta liste, et ce prestataire ne pourra pas se proposer à nouveau.
          </>
        }
        confirmLabel="Décliner"
        pending={decline.isPending}
        error={errorText(decline.error)}
        onConfirm={() =>
          declining &&
          decline.mutate(declining.proposal.id, {
            onSuccess: () => {
              setDeclining(null);
              toast({ title: 'Proposition déclinée' });
            },
          })
        }
      />
    </section>
  );
}

const errorText = (error: Error | null) =>
  error && (error instanceof ApiError ? error.message : 'L’action a échoué. Réessaie.');
