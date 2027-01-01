import { ApiError, useOpportunities, useOpportunity, type Opportunity } from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CalendarX2, CircleCheck, Send } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryState } from '@/components/QueryState';
import { Button, Card, EmptyState, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { longDay } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar, EventHeader } from '../../events/EventChrome';
import { MyProposalCard } from './MyProposalCard';
import { OpportunityFacts } from './OpportunityFacts';
import { ProposalFormSheet } from './ProposalFormSheet';
import { useOpportunityLabels } from './useOpportunityLabels';

/** Le besoin d'un client, vu par un prestataire concerné, et « Me proposer » (/pro/opportunites/:needId). */
export function OpportunityScreen() {
  const { needId = '' } = useLocalSearchParams<{ needId: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const opportunity = useOpportunity(needId);
  // La liste ne garde que les dates où il est libre : elle dit s'il peut se proposer.
  const list = useOpportunities();
  const notFound = opportunity.error instanceof ApiError && opportunity.error.status === 404;
  // Liste indisponible : on laisse le serveur décider à l'envoi.
  const isFree = !list.data || list.data.some((o) => o.id === needId);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <EventHeader title={t('opportunities.detail.header')} fallback="/pro/opportunites" />
      {notFound ? (
        <EmptyState
          className="flex-1"
          title={t('opportunities.detail.notFound')}
          description={t('opportunities.detail.notFoundHint')}
          action={
            <Button
              variant="outline"
              size="md"
              onPress={() => router.dismissTo('/pro/opportunites')}
            >
              {t('opportunities.detail.backToList')}
            </Button>
          }
        />
      ) : (
        <QueryState
          isPending={opportunity.isPending || list.isPending}
          isError={opportunity.isError}
          onRetry={() => void opportunity.refetch()}
          loadingLabel={t('opportunities.loading')}
        >
          {opportunity.data ? (
            <OpportunityView opportunity={opportunity.data} isFree={isFree} />
          ) : null}
        </QueryState>
      )}
    </SafeAreaView>
  );
}

function OpportunityView({ opportunity, isFree }: { opportunity: Opportunity; isFree: boolean }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { status } = useOpportunityLabels()(opportunity);
  const [formOpen, setFormOpen] = useState(false);
  const name = opportunity.clientName.split(' ')[0];
  const proposal = opportunity.myProposal;
  const canPropose = !proposal && opportunity.isOpen && isFree;

  return (
    <>
      <ScrollView className="flex-1" contentContainerClassName="gap-4 px-5 pb-10 pt-1">
        <View className="gap-1">
          <Heading>{opportunity.title}</Heading>
          <Text size="sm" tone="muted">
            {status}
          </Text>
        </View>

        {proposal ? (
          <MyProposalCard opportunity={opportunity} proposal={proposal} />
        ) : canPropose ? null : (
          <Unavailable opportunity={opportunity} />
        )}

        <Card className="gap-4 p-4">
          <OpportunityFacts opportunity={opportunity} detailed />
          {canPropose ? (
            <View className="flex-row items-center gap-2.5 rounded-xl bg-success-muted p-3">
              <CircleCheck size={17} color={colors.success} />
              <Text size="sm" weight="bold" tone="success" className="flex-1">
                {t('opportunities.detail.free')}
              </Text>
            </View>
          ) : null}
          <View className="gap-1.5">
            <Heading level={2}>{t('opportunities.detail.need')}</Heading>
            <Text>{opportunity.description}</Text>
          </View>
        </Card>

        <Card className="gap-1.5 p-4">
          <Heading level={2}>{t('opportunities.detail.how')}</Heading>
          <Text size="sm" tone="muted">
            {t('opportunities.detail.howHint', { name })}
          </Text>
        </Card>
      </ScrollView>

      {canPropose ? (
        <EventBottomBar>
          <View className="flex-1">
            <Button
              fullWidth
              onPress={() => setFormOpen(true)}
              icon={<Send size={18} color={colors['cta-foreground']} />}
            >
              {t('opportunities.form.title')}
            </Button>
          </View>
        </EventBottomBar>
      ) : null}
      <ProposalFormSheet
        needId={opportunity.id}
        title={opportunity.title}
        visible={formOpen}
        onClose={() => setFormOpen(false)}
        onSent={() => {
          setFormOpen(false);
          toast({
            title: t('opportunities.form.sent'),
            description: t('opportunities.form.sentHint', { name }),
          });
        }}
      />
    </>
  );
}

/** Pas de « Me proposer » : besoin terminé, ou date déjà prise. */
function Unavailable({ opportunity }: { opportunity: Opportunity }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const { isOpen, isFilled, eventDate } = opportunity;
  return (
    <Card className="gap-3 p-4">
      <View className="flex-row items-center gap-2.5">
        <CalendarX2 size={20} color={colors['muted-foreground']} />
        <Heading level={2} className="flex-1">
          {t(isOpen ? 'opportunities.detail.busy' : 'opportunities.detail.over')}
        </Heading>
      </View>
      <Text size="sm" tone="muted">
        {isOpen
          ? t('opportunities.detail.busyHint', { date: longDay(eventDate, locale) })
          : t(isFilled ? 'opportunities.detail.filledHint' : 'opportunities.detail.closedHint')}
      </Text>
      {isOpen ? (
        <Button
          variant="outline"
          size="md"
          fullWidth
          onPress={() => router.navigate('/pro/agenda')}
        >
          {t('opportunities.detail.seeAgenda')}
        </Button>
      ) : null}
    </Card>
  );
}
