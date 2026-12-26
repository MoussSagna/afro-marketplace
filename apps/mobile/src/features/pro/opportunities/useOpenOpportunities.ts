import { useOpportunities } from '@afro/common';

/** Les besoins à découvrir (« Pour moi ») : ceux auxquels je n'ai pas encore répondu. */
export function useOpenOpportunities() {
  const query = useOpportunities();
  return { ...query, open: (query.data ?? []).filter((o) => !o.myProposal) };
}
