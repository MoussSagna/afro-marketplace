import { formatPrice, isNewOpportunity, myProposalState, type Opportunity } from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Card, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { OpportunityFacts } from './OpportunityFacts';
import { ProposalStateBadge } from './ProposalStateBadge';
import { useOpportunityLabels } from './useOpportunityLabels';

/** Un besoin dans la liste : à découvrir (« Pour moi »), ou avec ma proposition (« Mes propositions »). */
export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const { status, place, budget } = useOpportunityLabels()(opportunity);
  const { myProposal: proposal } = opportunity;
  const isNew = !proposal && isNewOpportunity(opportunity, todayIso());
  const price = !proposal
    ? budget
    : proposal.priceFrom === undefined
      ? t('opportunities.noPrice')
      : t('events.needs.detail.priceFrom', { price: formatPrice(proposal.priceFrom, locale) });
  return (
    <Card className="rounded-2xl p-0">
      <Pressable
        testID="opportunity-card"
        accessibilityRole="link"
        accessibilityLabel={[
          opportunity.title,
          isNew && t('opportunities.new'),
          t(`events.types.${opportunity.eventType}`),
          eventDay(opportunity.eventDate, locale),
          place,
          t(`guestRanges.${opportunity.guestRange}`),
          price,
          proposal ? t(`opportunities.states.${myProposalState(opportunity)}`) : status,
        ]
          .filter(Boolean)
          .join(', ')}
        onPress={() =>
          router.push({
            pathname: '/pro/opportunites/[needId]',
            params: { needId: opportunity.id },
          })
        }
        className="gap-3 p-4 active:opacity-70"
      >
        <View className="flex-row items-start gap-3">
          <Text weight="bold" className="flex-1 text-[17px] leading-[23px]">
            {opportunity.title}
          </Text>
          {proposal ? <ProposalStateBadge opportunity={opportunity} /> : null}
          {isNew ? <Badge variant="sun">{t('opportunities.new')}</Badge> : null}
        </View>
        <OpportunityFacts opportunity={opportunity} />
        {proposal ? <Text size="sm" numberOfLines={3}>{`« ${proposal.message} »`}</Text> : null}
        <View className="flex-row items-center gap-3 border-t border-border pt-3">
          <View className="flex-1 gap-0.5">
            <Text weight="bold">{price}</Text>
            {proposal ? null : (
              <Text size="sm" tone="muted">
                {status}
              </Text>
            )}
          </View>
          <ChevronRight size={20} color={colors['muted-foreground']} />
        </View>
      </Pressable>
    </Card>
  );
}
