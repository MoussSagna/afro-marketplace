import { useOpportunities, type Opportunity } from '@afro/common';

/** Les besoins à découvrir (« Pour moi ») : ceux auxquels je n'ai pas encore répondu. */
export function useOpenOpportunities(): Opportunity[] {
  return (useOpportunities().data ?? []).filter((opportunity) => !opportunity.myProposal);
}
