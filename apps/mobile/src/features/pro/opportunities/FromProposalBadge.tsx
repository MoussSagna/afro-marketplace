import { useMyProposals } from '@afro/common';
import { Megaphone } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';

/** « Vient de ta proposition » : cette demande de devis fait suite à une proposition (« Opportunités »). Sinon, rien. */
export function FromProposalBadge({ requestId }: { requestId: string }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const proposals = useMyProposals();
  if (!proposals.data?.some((o) => o.myProposal?.quoteRequestId === requestId)) return null;
  return (
    <Badge icon={<Megaphone size={13} color={colors['muted-foreground']} />}>
      {t('opportunities.fromProposal')}
    </Badge>
  );
}
