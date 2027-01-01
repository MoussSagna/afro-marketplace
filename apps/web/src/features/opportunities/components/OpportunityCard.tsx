import { formatPrice, isNewOpportunity, type Opportunity } from '@afro/common';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { todayInParis } from '@/features/events/lib/eventDisplay';
import {
  OPPORTUNITIES_PATH,
  budgetLabel,
  competitionLabel,
  timeLeftLabel,
} from '../lib/opportunityDisplay';
import { OpportunityFacts } from './OpportunityFacts';
import { ProposalStateBadge } from './ProposalStateBadge';

/** Un besoin dans la liste : à découvrir (« Pour moi »), ou avec ma proposition (« Mes propositions »). */
export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const { myProposal: proposal } = opportunity;
  return (
    <article className="flex flex-col gap-3.5 rounded-[20px] border border-[#f1e5d8] bg-card p-4 shadow-card md:p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 font-sans text-[17px] leading-snug font-extrabold [overflow-wrap:anywhere] md:text-lg">
          {opportunity.title}
        </h2>
        {proposal ? (
          <ProposalStateBadge opportunity={opportunity} />
        ) : (
          isNewOpportunity(opportunity, todayInParis()) && (
            <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-[13px] font-extrabold text-accent-foreground">
              Nouveau
            </span>
          )
        )}
      </div>
      <OpportunityFacts opportunity={opportunity} />
      {proposal && (
        <p className="line-clamp-3 text-[15px] leading-relaxed [overflow-wrap:anywhere]">
          « {proposal.message} »
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3.5">
        <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
          <b className="text-[15.5px] text-foreground">
            {proposal
              ? proposal.priceFrom === undefined
                ? 'Sans prix indicatif'
                : `à partir de ${formatPrice(proposal.priceFrom)}`
              : budgetLabel(opportunity)}
          </b>
          {!proposal && (
            <span>
              {timeLeftLabel(opportunity)} · {competitionLabel(opportunity)}
            </span>
          )}
        </p>
        <Button
          asChild
          variant={proposal ? 'outline' : 'default'}
          className="h-11 rounded-full px-5 font-bold max-sm:w-full"
        >
          <Link
            to={`${OPPORTUNITIES_PATH}/${opportunity.id}`}
            aria-label={`Voir le besoin : ${opportunity.title}`}
          >
            {!proposal && <ArrowRight aria-hidden />}
            Voir le besoin
          </Link>
        </Button>
      </div>
    </article>
  );
}
