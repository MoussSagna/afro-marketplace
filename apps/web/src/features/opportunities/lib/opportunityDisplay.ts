import {
  formatBudgetSpan,
  opportunityDeadline,
  type MyProposalState,
  type Opportunity,
} from '@afro/common';
import { CircleCheck, CircleSlash, FileText, type LucideIcon } from 'lucide-react';
import {
  EVENT_TYPE_ICONS,
  plural,
  todayInParis,
  type StatusTone,
} from '@/features/events/lib/eventDisplay';

/*
 * L'affichage des opportunités du prestataire (« Publier un besoin ») : adresses, délai, distance, état. Les règles et le tri sont
 * dans `@afro/common` (rules/opportunityList.ts).
 */

export const OPPORTUNITIES_PATH = '/pro/opportunites';

export const eventTypeIcon = (opportunity: Opportunity) => EVENT_TYPE_ICONS[opportunity.eventType];

/** « Paris · à 12 km » ; la ville seule si la distance n'est pas connue ou si c'est sur place. */
export const placeLabel = ({ city, distanceKm }: Opportunity) =>
  distanceKm ? `${city} · à ${distanceKm} km` : city;

export const budgetLabel = ({ budgetMin, budgetMax }: Opportunity) =>
  formatBudgetSpan(budgetMin, budgetMax) ?? 'Budget non affiché';

/** « Encore 17 jours », « Dernier jour », « Terminé », « Pourvu ». */
export function timeLeftLabel(opportunity: Opportunity): string {
  const deadline = opportunityDeadline(opportunity, todayInParis());
  if (deadline.state === 'daysLeft') return `Encore ${plural(deadline.days, 'jour')}`;
  return { filled: 'Pourvu', over: 'Terminé', lastDay: 'Dernier jour' }[deadline.state];
}

export const competitionLabel = ({ proposalCount }: Opportunity) =>
  proposalCount === 0 ? 'Sois le premier' : plural(proposalCount, 'proposition');

/** L'état de ma proposition : couleur et icône (son nom est dans `MY_PROPOSAL_STATE_LABELS`). */
export const PROPOSAL_STATE_STYLE: Record<MyProposalState, { tone: StatusTone; icon: LucideIcon }> =
  {
    declined: { tone: 'closed', icon: CircleSlash },
    quoteAsked: { tone: 'success', icon: FileText },
    needFilled: { tone: 'closed', icon: CircleSlash },
    needClosed: { tone: 'closed', icon: CircleSlash },
    sent: { tone: 'success', icon: CircleCheck },
  };
