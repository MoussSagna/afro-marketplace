import { opportunityDeadline, type Opportunity } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { todayIso } from '@/lib/dates';
import { useBudgetLabel } from '../../requests/useBudgetLabel';

/** Les textes d'une opportunité : « Encore 17 jours », « Sois le premier », « Paris · à 12 km », le budget. */
export function useOpportunityLabels() {
  const { t } = useTranslation();
  const budgetLabel = useBudgetLabel();
  return (opportunity: Opportunity) => {
    const { city, distanceKm, proposalCount, budgetMin, budgetMax } = opportunity;
    const deadline = opportunityDeadline(opportunity, todayIso());
    const timeLeft =
      deadline.state === 'daysLeft'
        ? t('opportunities.daysLeft', { count: deadline.days })
        : t(`opportunities.${deadline.state}`);
    const competition =
      proposalCount > 0
        ? t('events.needs.proposals', { count: proposalCount })
        : t('opportunities.first');
    return {
      status: `${timeLeft} · ${competition}`,
      // La ville seule si la distance n'est pas connue, ou si c'est sur place.
      place: distanceKm ? t('opportunities.place', { city, km: distanceKm }) : city,
      budget:
        budgetMin === undefined && budgetMax === undefined
          ? t('events.needs.preview.noBudget')
          : budgetLabel({ budgetMin, budgetMax }),
    };
  };
}
