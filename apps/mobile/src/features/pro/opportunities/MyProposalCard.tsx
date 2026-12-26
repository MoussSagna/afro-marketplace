import {
  formatPrice,
  useWithdrawEventProposal,
  type EventProposal,
  type Opportunity,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { FileText, Undo2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ConfirmModal } from '@/components/ConfirmModal';
import { Button, Card, Heading, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { requestHref } from '../../requests/requestHref';
import { ProposalStateBadge } from './ProposalStateBadge';

/** Ma proposition envoyée : à retirer tant que le besoin est ouvert, ou la demande de devis qu'elle a value. */
export function MyProposalCard({
  opportunity,
  proposal,
}: {
  opportunity: Opportunity;
  proposal: EventProposal;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const router = useRouter();
  const colors = useThemeColors();
  const withdraw = useWithdrawEventProposal(opportunity.id);
  const [confirming, setConfirming] = useState(false);
  const { quoteRequestId } = proposal;
  return (
    <Card className="gap-3 p-4" testID="my-proposal">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Heading level={2}>{t('opportunities.detail.myProposal')}</Heading>
        <ProposalStateBadge opportunity={opportunity} />
      </View>
      <Text>{proposal.message}</Text>
      {proposal.priceFrom !== undefined ? (
        <Text weight="bold">
          {t('events.needs.detail.priceFrom', { price: formatPrice(proposal.priceFrom, locale) })}
        </Text>
      ) : null}
      {quoteRequestId ? (
        <Button
          variant="primary"
          size="md"
          fullWidth
          onPress={() => router.push(requestHref(quoteRequestId, 'provider'))}
          icon={<FileText size={18} color={colors['primary-foreground']} />}
        >
          {t('opportunities.detail.seeRequest')}
        </Button>
      ) : proposal.status === 'sent' && opportunity.isOpen ? (
        <Button
          variant="outline"
          size="md"
          fullWidth
          onPress={() => {
            withdraw.reset();
            setConfirming(true);
          }}
          icon={<Undo2 size={18} color={colors.primary} />}
        >
          {t('opportunities.detail.withdraw')}
        </Button>
      ) : null}
      <ConfirmModal
        visible={confirming}
        onCancel={() => setConfirming(false)}
        onConfirm={() =>
          withdraw.mutate(undefined, {
            onSuccess: () => {
              setConfirming(false);
              toast({ title: t('opportunities.detail.withdrawn') });
            },
          })
        }
        icon={Undo2}
        title={t('opportunities.detail.withdrawTitle')}
        message={t('opportunities.detail.withdrawMessage')}
        confirmLabel={t('opportunities.detail.withdrawConfirm')}
        pending={withdraw.isPending}
        error={withdraw.isError ? apiError(withdraw.error) : null}
      />
    </Card>
  );
}
