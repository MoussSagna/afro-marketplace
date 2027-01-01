import { MY_PROPOSAL_STATE_LABELS, myProposalState, type Opportunity } from '@afro/common';
import { TONE_CLASSES } from '@/features/events/lib/eventDisplay';
import { cn } from '@/lib/utils';
import { PROPOSAL_STATE_STYLE } from '../lib/opportunityDisplay';

/** « Envoyée », « Devis demandé », « Pas retenue », « Besoin pourvu » ou « Besoin fermé ». */
export function ProposalStateBadge({ opportunity }: { opportunity: Opportunity }) {
  const state = myProposalState(opportunity);
  const { tone, icon: Icon } = PROPOSAL_STATE_STYLE[state];
  return (
    <span
      className={cn(
        'inline-flex h-7 w-fit shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold',
        TONE_CLASSES[tone],
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {MY_PROPOSAL_STATE_LABELS[state]}
    </span>
  );
}
