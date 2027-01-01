import {
  ApiError,
  PROPOSAL_SORT_ORDER,
  sortProposals,
  useCategories,
  useCloseEventNeed,
  useDeclineEventProposal,
  useEvent,
  useEventNeeds,
  useNeedProposals,
  type EventDetails,
  type EventNeedSummary,
  type ProposalSort,
  type ReceivedProposal,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, CircleCheck, Pencil, X } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmModal } from '@/components/ConfirmModal';
import { QueryState } from '@/components/QueryState';
import { Badge, Button, Card, Chip, EmptyState, Heading, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetLabel } from '../../requests/useBudgetLabel';
import { EventHeader } from '../EventChrome';
import { NeedNotFound } from './NeedNotFound';
import { ProposalCard } from './ProposalCard';
import { useNeedLabels } from './useNeedLabels';

/** Un besoin publié et ses propositions (/evenements/:id/besoins/:needId), comme sur le site. */
export function EventNeedScreen() {
  const { eventId = '', needId = '' } = useLocalSearchParams<{ eventId: string; needId: string }>();
  const { t } = useTranslation();
  const details = useEvent(eventId);
  const needs = useEventNeeds(eventId);
  const need = needs.data?.find((n) => n.id === needId);
  const notFound =
    [details, needs].some((q) => q.error instanceof ApiError && q.error.status === 404) ||
    (needs.isSuccess && !need);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <EventHeader
        title={t('events.needs.detail.header')}
        fallback={{ pathname: '/evenements/[eventId]', params: { eventId } }}
      />
      {notFound ? (
        <NeedNotFound />
      ) : (
        <QueryState
          isPending={details.isPending || needs.isPending}
          isError={details.isError || needs.isError}
          onRetry={() => {
            void details.refetch();
            void needs.refetch();
          }}
          loadingLabel={t('events.needs.loading')}
        >
          {details.data && need ? <NeedView details={details.data} need={need} /> : null}
        </QueryState>
      )}
    </SafeAreaView>
  );
}

const NEXT_STEPS = ['nextQuote', 'nextTalk', 'nextAccept'] as const;

function NeedView({ details, need }: { details: EventDetails; need: EventNeedSummary }) {
  const { event, providers } = details;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const budgetLabel = useBudgetLabel();
  const { state, deadline } = useNeedLabels()(need, event);
  const proposals = useNeedProposals(event.id, need.id);
  const category = useCategories().data?.find((c) => c.id === need.categoryId);
  const close = useCloseEventNeed(event.id);
  const decline = useDeclineEventProposal(event.id, need.id);
  const [sort, setSort] = useState<ProposalSort>('recent');
  const [closing, setClosing] = useState(false);
  const [declining, setDeclining] = useState<ReceivedProposal | null>(null);
  const hasBudget = need.budgetMin !== undefined || need.budgetMax !== undefined;
  const received = proposals.data ?? [];
  const isGood = state === 'open' || state === 'filled';

  return (
    <>
      <ScrollView
        contentContainerClassName="gap-5 px-5 pt-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        <View className="gap-2">
          <Heading>{need.title}</Heading>
          <Text size="sm" tone="muted">
            {[category && categoryName(category), eventDay(event.date, locale), event.city]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          <Badge
            variant={isGood ? 'success' : 'muted'}
            icon={state === 'filled' ? <CircleCheck size={13} color={colors.success} /> : undefined}
          >
            {deadline}
          </Badge>
        </View>

        <View className="gap-3">
          <Heading level={2} accessibilityLiveRegion="polite">
            {t('events.needs.proposals', { count: received.length || need.proposalCount })}
          </Heading>
          {received.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pr-5"
              accessibilityLabel={t('events.needs.detail.sort')}
            >
              {PROPOSAL_SORT_ORDER.map((id) => (
                <Chip key={id} selected={sort === id} onPress={() => setSort(id)}>
                  {t(`events.needs.detail.sorts.${id}`)}
                </Chip>
              ))}
            </ScrollView>
          ) : null}
          <QueryState
            isPending={proposals.isPending}
            isError={proposals.isError}
            onRetry={() => void proposals.refetch()}
            loadingLabel={t('events.needs.detail.loadingProposals')}
          >
            {received.length === 0 ? (
              <Card>
                <EmptyState
                  className="px-6 py-7"
                  title={t(
                    state === 'open' ? 'events.needs.detail.empty' : 'events.needs.noProposal',
                  )}
                  description={t(
                    state === 'open'
                      ? 'events.needs.detail.emptyHint'
                      : 'events.needs.detail.emptyClosedHint',
                  )}
                />
              </Card>
            ) : (
              sortProposals(received, sort).map((item) => (
                <ProposalCard
                  key={item.proposal.id}
                  received={item}
                  eventId={event.id}
                  entry={providers.find((p) => p.provider.id === item.provider.id)}
                  needFilled={state === 'filled'}
                  onDecline={() => {
                    decline.reset();
                    setDeclining(item);
                  }}
                />
              ))
            )}
          </QueryState>
        </View>

        <Card className="gap-2 p-4">
          <Heading level={2}>{t('events.needs.detail.yourNeed')}</Heading>
          <Text>{need.description}</Text>
          {hasBudget ? (
            <Text size="sm" weight="semibold">
              {t('events.needs.detail.budget', { budget: budgetLabel(need) })}
            </Text>
          ) : null}
          {hasBudget && !need.showBudget ? (
            <Text size="sm" tone="muted">
              {t('events.needs.detail.budgetHidden')}
            </Text>
          ) : null}
          {need.status === 'open' ? (
            <View className="mt-2 gap-2">
              <Button
                variant="outline"
                size="md"
                fullWidth
                onPress={() =>
                  router.push({
                    pathname: '/evenements/[eventId]/besoins/[needId]/modifier',
                    params: { eventId: event.id, needId: need.id },
                  })
                }
                icon={<Pencil size={17} color={colors.primary} />}
              >
                {t('events.needs.form.editTitle')}
              </Button>
              <Button
                variant="ghost"
                size="md"
                fullWidth
                onPress={() => {
                  close.reset();
                  setClosing(true);
                }}
                icon={<Check size={17} color={colors.foreground} />}
              >
                {t('events.needs.detail.close')}
              </Button>
            </View>
          ) : null}
        </Card>

        {state === 'open' ? (
          <Card className="gap-3 p-4">
            <Heading level={2}>{t('events.needs.detail.next')}</Heading>
            {NEXT_STEPS.map((step, index) => (
              <View key={step} className="flex-row gap-3">
                <View className="h-6 w-6 items-center justify-center rounded-full bg-muted">
                  <Text size="xs" weight="bold">
                    {String(index + 1)}
                  </Text>
                </View>
                <Text size="sm" className="flex-1">
                  {t(`events.needs.detail.${step}`)}
                </Text>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>

      <ConfirmModal
        visible={closing}
        onCancel={() => setClosing(false)}
        onConfirm={() =>
          close.mutate(need.id, {
            onSuccess: () => {
              setClosing(false);
              toast({ title: t('events.needs.detail.closedToast') });
            },
          })
        }
        icon={CircleCheck}
        tone="warning"
        title={t('events.needs.detail.closeTitle')}
        message={t('events.needs.detail.closeMessage')}
        note={t('events.needs.detail.closeNote')}
        confirmLabel={t('events.needs.detail.closeConfirm')}
        pending={close.isPending}
        error={close.isError ? apiError(close.error) : null}
      />
      <ConfirmModal
        visible={!!declining}
        onCancel={() => setDeclining(null)}
        onConfirm={() =>
          declining &&
          decline.mutate(declining.proposal.id, {
            onSuccess: () => {
              setDeclining(null);
              toast({ title: t('events.needs.detail.declinedToast') });
            },
          })
        }
        icon={X}
        title={t('events.needs.detail.declineTitle')}
        message={t('events.needs.detail.declineMessage', {
          name: declining?.provider.displayName ?? '',
        })}
        confirmLabel={t('events.needs.detail.declineConfirm')}
        pending={decline.isPending}
        error={decline.isError ? apiError(decline.error) : null}
      />
    </>
  );
}
