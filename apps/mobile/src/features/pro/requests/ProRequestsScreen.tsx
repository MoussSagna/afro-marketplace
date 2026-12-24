import {
  defaultRequestSort,
  groupProviderRequests,
  matchesRequestDate,
  matchesRequestSearch,
  sortRequests,
  useMyProviderProfile,
  useQuoteRequests,
  type EventType,
  type ProviderRequestTab,
  type RequestDateFilter,
  type RequestSort,
} from '@afro/common';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import emptyImage from '../../../../assets/images/aucun-resultat.webp';
import { AppearItem } from '@/components/AppearItem';
import { QueryState } from '@/components/QueryState';
import { Button, EmptyState, Text } from '@/components/ui';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { useCollapseOnScroll } from '../../navigation/useCollapseOnScroll';
import { ProRequestCard } from './ProRequestCard';
import { REQUESTS_HEADER_HEIGHT, RequestsHeader } from './RequestsHeader';
import { RequestFiltersSheet } from './RequestFiltersSheet';
import { ReplyFastTip } from './ReplyFastTip';

/**
 * « Demandes reçues » (S3), l'onglet Demandes du prestataire, comme le site sur téléphone (sprint T2) : 5 onglets,
 * une recherche, un filtre par date et un tri. Pas de titre : l'onglet du bas dit déjà où on est. L'en-tête se
 * réduit quand on descend. Les règles (onglets, recherche, tri) sont celles du site, dans `@afro/common`.
 */
export function ProRequestsScreen({ now = new Date() }: { now?: Date }) {
  const { t } = useTranslation();
  const requests = useQuoteRequests('provider');
  const profile = useMyProviderProfile();
  const onScroll = useCollapseOnScroll();
  const list = useRef<FlatList>(null);
  const [tab, setTab] = useState<ProviderRequestTab>('toHandle');
  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<RequestDateFilter>('all');
  /** `null` : le tri par défaut de l'onglet. */
  const [sort, setSort] = useState<RequestSort | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const byTab = groupProviderRequests(requests.data ?? [], now);
  const activeSort = sort ?? defaultRequestSort(tab);
  const typeLabels = t('eventTypes', { returnObjects: true }) as Record<EventType, string>;
  const matching = (date: RequestDateFilter) =>
    byTab[tab].filter(
      (s) => matchesRequestSearch(s, query, typeLabels) && matchesRequestDate(s.request, date, now),
    );
  const visible = sortRequests(matching(dateFilter), activeSort);
  const filtering = query.trim() !== '' || dateFilter !== 'all';
  const nothingYet = requests.data?.length === 0;

  const changeTab = (next: ProviderRequestTab) => {
    setTab(next);
    list.current?.scrollToOffset({ offset: 0, animated: false });
    useTabBarStore.getState().expand();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <QueryState
        isPending={requests.isPending}
        isError={requests.isError}
        onRetry={() => void requests.refetch()}
        loadingLabel={t('requests.loading')}
      >
        {/* Ce qui dépasse en haut est coupé : la recherche y glisse quand l'en-tête se réduit. */}
        <View className="flex-1 overflow-hidden">
          <FlatList
            ref={list}
            data={visible}
            keyExtractor={(item) => item.request.id}
            accessibilityLabel={t('proRequests.title')}
            renderItem={({ item, index }) => (
              <AppearItem index={index}>
                <ProRequestCard summary={item} now={now} />
              </AppearItem>
            )}
            onScroll={onScroll}
            scrollEventThrottle={16}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerClassName="gap-3 px-5"
            contentContainerStyle={{
              paddingTop: nothingYet ? 0 : REQUESTS_HEADER_HEIGHT,
              paddingBottom: TAB_BAR_SPACE,
              flexGrow: 1,
            }}
            refreshControl={
              <RefreshControl
                refreshing={requests.isRefetching}
                onRefresh={() => void requests.refetch()}
                progressViewOffset={nothingYet ? 0 : REQUESTS_HEADER_HEIGHT}
              />
            }
            ListHeaderComponent={
              visible.length > 0 ? (
                <Text size="xs" weight="semibold" tone="muted">
                  {t('proRequests.summary', {
                    count: visible.length,
                    sort: t(`proRequests.sorts.${activeSort}`).toLowerCase(),
                  })}
                </Text>
              ) : undefined
            }
            ListEmptyComponent={
              nothingYet ? (
                <EmptyState
                  className="flex-1"
                  image={emptyImage}
                  title={t('proRequests.emptyTitle')}
                  description={t('proRequests.emptyHint')}
                />
              ) : (
                <View className="items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-10">
                  <Text tone="muted" className="text-center">
                    {filtering ? t('proRequests.noMatch') : t(`proRequests.empty.${tab}`)}
                  </Text>
                  {filtering ? (
                    <Button
                      variant="outline"
                      size="md"
                      className="self-center"
                      onPress={() => {
                        setQuery('');
                        setDateFilter('all');
                      }}
                    >
                      {t('proRequests.clearSearch')}
                    </Button>
                  ) : null}
                </View>
              )
            }
            ListFooterComponent={
              tab === 'toHandle' && !nothingYet ? (
                <ReplyFastTip
                  responseTimeHours={profile.data?.profile.responseTimeHours}
                  onSeeClosed={() => changeTab('closed')}
                />
              ) : undefined
            }
          />
          {nothingYet ? null : (
            <RequestsHeader
              tab={tab}
              counts={byTab}
              onTabChange={changeTab}
              query={query}
              onQueryChange={setQuery}
              filtersActive={dateFilter !== 'all' || sort !== null}
              onOpenFilters={() => setFiltersOpen(true)}
            />
          )}
        </View>
      </QueryState>
      <RequestFiltersSheet
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        dateFilter={dateFilter}
        sort={activeSort}
        defaultSort={defaultRequestSort(tab)}
        countWith={(date) => matching(date).length}
        onApply={(date, nextSort) => {
          setDateFilter(date);
          setSort(nextSort === defaultRequestSort(tab) ? null : nextSort);
          setFiltersOpen(false);
        }}
      />
    </SafeAreaView>
  );
}
