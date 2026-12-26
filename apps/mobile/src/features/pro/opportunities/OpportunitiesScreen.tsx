import {
  OPPORTUNITY_SORT_ORDER,
  sortOpportunities,
  useMyProposals,
  type OpportunitySort,
} from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppearItem } from '@/components/AppearItem';
import { CountPill } from '@/components/CountPill';
import { QueryState } from '@/components/QueryState';
import { BackHeader, Chip, EmptyState, Text } from '@/components/ui';
import { MatchingNote } from './MatchingNote';
import { OpportunityCard } from './OpportunityCard';
import { useOpenOpportunities } from './useOpenOpportunities';

const TABS = ['forMe', 'mine'] as const;

/**
 * « Opportunités » (« Publier un besoin » côté prestataire), comme sur le site : les besoins des clients qui le
 * concernent (sa catégorie, sa zone, ses dates libres), et les propositions qu'il a envoyées.
 */
export function OpportunitiesScreen() {
  const { t } = useTranslation();
  const opportunities = useOpenOpportunities();
  const proposals = useMyProposals();
  const [tab, setTab] = useState<(typeof TABS)[number]>('forMe');
  const [sort, setSort] = useState<OpportunitySort>('recent');
  const isForMe = tab === 'forMe';
  const query = isForMe ? opportunities : proposals;
  const counts = { forMe: opportunities.open.length, mine: proposals.data?.length ?? 0 };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <BackHeader title={t('opportunities.title')} />
      <View
        className="flex-row gap-2 border-b border-border px-5 pb-3 pt-1"
        accessibilityRole="tablist"
        accessibilityLabel={t('opportunities.tabs')}
      >
        {TABS.map((id) => (
          <CountPill
            key={id}
            name={t(`opportunities.${id}`)}
            count={counts[id]}
            label={`${t(`opportunities.${id}`)}, ${counts[id]}`}
            highlight={id === 'forMe'}
            selected={id === tab}
            onPress={() => setTab(id)}
          />
        ))}
      </View>
      <FlatList
        // Une liste par onglet : chacune repart du haut.
        key={tab}
        data={isForMe ? sortOpportunities(opportunities.open, sort) : (proposals.data ?? [])}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <AppearItem index={index}>
            <OpportunityCard opportunity={item} />
          </AppearItem>
        )}
        contentContainerClassName="gap-3.5 px-5 pb-10 pt-4"
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching}
            onRefresh={() => {
              void opportunities.refetch();
              void proposals.refetch();
            }}
          />
        }
        ListHeaderComponent={
          isForMe ? (
            <View className="gap-3.5">
              <Text size="sm" tone="muted">
                {t('opportunities.intro')}
              </Text>
              <MatchingNote />
              {counts.forMe > 1 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="gap-2 pr-5"
                  accessibilityLabel={t('opportunities.sort')}
                >
                  {OPPORTUNITY_SORT_ORDER.map((id) => (
                    <Chip key={id} selected={sort === id} onPress={() => setSort(id)}>
                      {t(`opportunities.sorts.${id}`)}
                    </Chip>
                  ))}
                </ScrollView>
              ) : null}
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <QueryState
            isPending={query.isPending}
            isError={query.isError}
            onRetry={() => void query.refetch()}
            loadingLabel={t('opportunities.loading')}
          >
            <EmptyState
              className="py-8"
              title={t(isForMe ? 'opportunities.empty' : 'opportunities.noProposal')}
              description={t(isForMe ? 'opportunities.emptyHint' : 'opportunities.noProposalHint')}
            />
          </QueryState>
        }
      />
    </SafeAreaView>
  );
}
