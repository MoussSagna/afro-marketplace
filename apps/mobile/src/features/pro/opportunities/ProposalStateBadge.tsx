import { myProposalState, type Opportunity } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';

/** « Envoyée », « Devis demandé », « Pas retenue », « Besoin pourvu » ou « Besoin fermé ». */
export function ProposalStateBadge({ opportunity }: { opportunity: Opportunity }) {
  const { t } = useTranslation();
  const state = myProposalState(opportunity);
  return (
    <Badge variant={state === 'sent' || state === 'quoteAsked' ? 'success' : 'muted'}>
      {t(`opportunities.states.${state}`)}
    </Badge>
  );
}
