import {
  ApiError,
  formatPrice,
  useOpportunities,
  useOpportunity,
  useWithdrawEventProposal,
  type EventProposal,
  type Opportunity,
} from '@afro/common';
import { ArrowLeft, CalendarX2, CircleCheck, FileText, Send, Undo2, X } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { usePhonePageHeader } from '@/components/layout/usePhonePageHeader';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { formatEventDay } from '@/features/events/lib/eventDisplay';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/stores/toasts';
import { OpportunityFacts } from '../components/OpportunityFacts';
import { ProposalForm } from '../components/ProposalForm';
import { ProposalStateBadge } from '../components/ProposalStateBadge';
import { OPPORTUNITIES_PATH, competitionLabel, timeLeftLabel } from '../lib/opportunityDisplay';

const CARD = 'rounded-[20px] border border-[#f1e5d8] bg-card p-5 shadow-card';

/** Le besoin d'un client, vu par un prestataire concerné, et « Me proposer » (`/pro/opportunites/:needId`). */
export function OpportunityPage() {
  const { needId = '' } = useParams();
  const opportunity = useOpportunity(needId);
  // La liste ne garde que les dates où il est libre : elle dit s'il peut se proposer.
  const list = useOpportunities();
  usePageMeta(opportunity.data?.title ?? 'Opportunité');

  if (opportunity.isPending || list.isPending) {
    return <Skeleton className="h-96 rounded-[20px]" role="status" aria-label="Chargement" />;
  }
  if (opportunity.isError) {
    if (opportunity.error instanceof ApiError && opportunity.error.status === 404) {
      return <NotFoundPage />;
    }
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger ce besoin. Réessaie dans un instant.
      </p>
    );
  }
  // Liste indisponible : on laisse le serveur décider à l'envoi.
  const isFree = !list.data || list.data.some((o) => o.id === needId);
  return <OpportunityView opportunity={opportunity.data} isFree={isFree} />;
}

function OpportunityView({ opportunity, isFree }: { opportunity: Opportunity; isFree: boolean }) {
  const { isPhone, header, titleRef } = usePhonePageHeader({
    title: opportunity.title,
    backTo: OPPORTUNITIES_PATH,
    backLabel: 'Retour aux opportunités',
  });
  const [formOpen, setFormOpen] = useState(false);
  const firstName = opportunity.clientName.split(' ')[0];
  const proposal = opportunity.myProposal;
  const canPropose = !proposal && opportunity.isOpen && isFree;

  function onSent() {
    setFormOpen(false);
    toast({
      title: 'Proposition envoyée',
      description: `Si ${firstName} te demande un devis, tu le verras dans Demandes.`,
    });
  }

  return (
    <section aria-labelledby="opportunity-title" className="flex flex-col gap-5">
      {header}
      {!isPhone && (
        <Link
          to={OPPORTUNITIES_PATH}
          className="flex min-h-11 w-fit items-center gap-1.5 text-[15px] font-extrabold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Opportunités
        </Link>
      )}
      <header>
        <h1
          ref={titleRef}
          id="opportunity-title"
          className="font-display text-[26px] leading-tight font-bold [overflow-wrap:anywhere] sm:text-[30px]"
        >
          {opportunity.title}
        </h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {timeLeftLabel(opportunity)} · {competitionLabel(opportunity)}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className={`${CARD} flex flex-col gap-4`}>
            <OpportunityFacts opportunity={opportunity} detailed />
            {canPropose && (
              <p className="flex items-center gap-2.5 rounded-xl bg-success-muted p-3 text-sm font-bold text-success">
                <CircleCheck className="size-4 shrink-0" aria-hidden />
                Tu es libre ce jour-là.
              </p>
            )}
            <div>
              <h2 className="font-sans text-lg font-extrabold">Le besoin</h2>
              <p className="mt-1.5 text-base leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">
                {opportunity.description}
              </p>
            </div>
          </div>
          <div className={CARD}>
            <h2 className="font-sans text-lg font-extrabold">Comment ça se passe</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
              {firstName} compare les propositions. Si la tienne lui plaît, tu reçois une demande de
              devis et la conversation s’ouvre.
            </p>
          </div>
        </div>

        {proposal ? (
          <MyProposal opportunity={opportunity} proposal={proposal} />
        ) : !canPropose ? (
          <Unavailable opportunity={opportunity} />
        ) : (
          !isPhone && (
            <aside aria-labelledby="propose-title" className={`${CARD} lg:sticky lg:top-8`}>
              <h2 id="propose-title" className="mb-3 font-sans text-lg font-extrabold">
                Me proposer
              </h2>
              <ProposalForm needId={opportunity.id} onSent={onSent} />
            </aside>
          )
        )}
      </div>

      {isPhone && canPropose && (
        <>
          {createPortal(
            <div
              data-phone-action-bar
              className="fixed inset-x-0 bottom-0 z-30 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
            >
              <Button
                variant="cta"
                className="h-12 w-full rounded-full text-base font-bold"
                onClick={() => setFormOpen(true)}
              >
                <Send aria-hidden />
                Me proposer
              </Button>
            </div>,
            document.body,
          )}
          <Drawer open={formOpen} onOpenChange={setFormOpen}>
            <DrawerContent className="h-auto max-h-[92dvh]">
              <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <div className="flex items-center justify-between gap-3">
                  <DrawerTitle className="font-extrabold">Me proposer</DrawerTitle>
                  <DrawerClose asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-11 rounded-full"
                      aria-label="Fermer"
                    >
                      <X aria-hidden />
                    </Button>
                  </DrawerClose>
                </div>
                <DrawerDescription>{opportunity.title}</DrawerDescription>
                <ProposalForm needId={opportunity.id} onSent={onSent} />
              </div>
            </DrawerContent>
          </Drawer>
        </>
      )}
    </section>
  );
}

/** Pas de formulaire : besoin terminé, ou date déjà prise. */
function Unavailable({ opportunity }: { opportunity: Opportunity }) {
  return (
    <aside className={`${CARD} flex flex-col gap-3`}>
      <h2 className="flex items-center gap-2.5 font-sans text-lg font-extrabold">
        <CalendarX2 className="size-5 text-muted-foreground" aria-hidden />
        {opportunity.isOpen ? 'Tu n’es pas libre ce jour-là' : 'C’est terminé'}
      </h2>
      <p className="text-[15px] text-muted-foreground">
        {opportunity.isOpen
          ? `Le ${formatEventDay(opportunity.eventDate).toLowerCase()} est indisponible dans ton agenda.`
          : opportunity.isFilled
            ? 'Le client a trouvé son prestataire.'
            : 'Ce besoin ne reçoit plus de propositions.'}
      </p>
      {opportunity.isOpen && (
        <Button asChild variant="outline" className="h-11 rounded-full font-bold">
          <Link to="/pro/agenda">Voir mon agenda</Link>
        </Button>
      )}
    </aside>
  );
}

/** Ma proposition envoyée : à retirer tant que le besoin est ouvert, ou la demande de devis qu'elle a value. */
function MyProposal({
  opportunity,
  proposal,
}: {
  opportunity: Opportunity;
  proposal: EventProposal;
}) {
  const withdraw = useWithdrawEventProposal(opportunity.id);
  const [confirming, setConfirming] = useState(false);
  return (
    <aside aria-labelledby="my-proposal-title" className={`${CARD} flex flex-col gap-3.5`}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="my-proposal-title" className="font-sans text-lg font-extrabold">
          Ma proposition
        </h2>
        <ProposalStateBadge opportunity={opportunity} />
      </div>
      <p className="text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">
        {proposal.message}
      </p>
      {proposal.priceFrom !== undefined && (
        <p className="font-extrabold">à partir de {formatPrice(proposal.priceFrom)}</p>
      )}
      {proposal.quoteRequestId && (
        <Button asChild className="h-11 rounded-full font-bold">
          <Link to={`/pro/demandes/${proposal.quoteRequestId}`}>
            <FileText aria-hidden />
            Voir la demande de devis
          </Link>
        </Button>
      )}
      {proposal.status === 'sent' && opportunity.isOpen && !proposal.quoteRequestId && (
        <Button
          variant="outline"
          className="h-11 rounded-full font-bold"
          onClick={() => setConfirming(true)}
        >
          <Undo2 aria-hidden />
          Retirer ma proposition
        </Button>
      )}
      <ConfirmDialog
        sheetOnPhone
        open={confirming}
        onOpenChange={(open) => {
          setConfirming(open);
          withdraw.reset();
        }}
        icon={Undo2}
        title="Retirer ta proposition ?"
        description="Le client ne la verra plus. Tu pourras te proposer à nouveau tant que le besoin est ouvert."
        confirmLabel="Retirer"
        pending={withdraw.isPending}
        error={
          withdraw.error &&
          (withdraw.error instanceof ApiError
            ? withdraw.error.message
            : 'Le retrait a échoué. Réessaie.')
        }
        onConfirm={() =>
          withdraw.mutate(undefined, {
            onSuccess: () => {
              setConfirming(false);
              toast({ title: 'Proposition retirée' });
            },
          })
        }
      />
    </aside>
  );
}
