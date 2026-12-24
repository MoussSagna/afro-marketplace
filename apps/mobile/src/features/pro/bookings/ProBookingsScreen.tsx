import {
  PROVIDER_BOOKING_TABS,
  groupProviderBookings,
  sortBookingsForTab,
  useBookings,
  useQuoteRequests,
  type ProviderBookingTab,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import emptyImage from '../../../../assets/images/aucun-resultat.webp';
import { AppearItem } from '@/components/AppearItem';
import { CountPill } from '@/components/CountPill';
import { QueryState } from '@/components/QueryState';
import { BackHeader, Button, EmptyState, Text } from '@/components/ui';
import { todayIso } from '@/lib/dates';
import { AfterEventCard } from './AfterEventCard';
import { ProBookingCard } from './ProBookingCard';

/**
 * « Réservations » du prestataire (les devis acceptés), comme le site sur téléphone (sprint T4) : 3 onglets (à venir,
 * passées, annulées), une carte par réservation et l'encart « Après l'événement ». La demande d'origine donne le
 * type d'événement, la ville, les invités et la conversation.
 */
export function ProBookingsScreen({ now: fixedNow }: { now?: Date }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [today] = useState(() => todayIso(fixedNow));
  const bookings = useBookings('provider');
  const requests = useQuoteRequests('provider');
  const [tab, setTab] = useState<ProviderBookingTab>('upcoming');
  const list = useRef<FlatList>(null);

  const byTab = groupProviderBookings(bookings.data ?? [], today);
  const items = sortBookingsForTab(byTab[tab], tab);
  const requestById = new Map((requests.data ?? []).map((s) => [s.request.id, s]));
  const refresh = () => {
    void bookings.refetch();
    void requests.refetch();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <BackHeader title={t('proBookings.title')} />
      <QueryState
        // Sans les demandes, les cartes n'auraient ni type ni ville : on les attend (une erreur n'empêche rien).
        isPending={bookings.isPending || requests.isPending}
        isError={bookings.isError}
        onRetry={refresh}
        loadingLabel={t('bookings.loading')}
      >
        {bookings.data?.length === 0 ? (
          <EmptyState
            className="flex-1"
            image={emptyImage}
            title={t('proBookings.emptyTitle')}
            description={t('proBookings.emptyHint')}
            action={
              <Button size="md" onPress={() => router.navigate('/pro/demandes')}>
                {t('bookings.seeRequests')}
              </Button>
            }
          />
        ) : (
          <>
            <View className="border-b border-border pb-3 pt-1">
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                accessibilityRole="tablist"
                accessibilityLabel={t('proBookings.tabs')}
                contentContainerClassName="gap-2 px-5"
              >
                {PROVIDER_BOOKING_TABS.map((id) => {
                  const name = t(`proBookings.tabNames.${id}`);
                  const count = byTab[id].length;
                  return (
                    <CountPill
                      key={id}
                      name={name}
                      count={count}
                      label={t('proBookings.tabLabel', { name, count })}
                      highlight={id === 'upcoming'}
                      selected={id === tab}
                      onPress={() => {
                        setTab(id);
                        list.current?.scrollToOffset({ offset: 0, animated: false });
                      }}
                    />
                  );
                })}
              </ScrollView>
            </View>
            <FlatList
              ref={list}
              data={items}
              keyExtractor={(item) => item.booking.id}
              accessibilityLabel={t('proBookings.title')}
              renderItem={({ item, index }) => (
                <AppearItem index={index}>
                  <ProBookingCard
                    summary={item}
                    request={requestById.get(item.booking.quoteRequestId)}
                    tab={tab}
                    today={today}
                  />
                </AppearItem>
              )}
              contentContainerClassName="gap-3 px-5 pb-10 pt-3.5"
              refreshControl={
                <RefreshControl refreshing={bookings.isRefetching} onRefresh={refresh} />
              }
              ListHeaderComponent={
                items.length > 0 ? (
                  <Text size="xs" weight="semibold" tone="muted">
                    {t(
                      tab === 'upcoming' ? 'proBookings.nearestFirst' : 'proBookings.latestFirst',
                      {
                        count: items.length,
                      },
                    )}
                  </Text>
                ) : undefined
              }
              ListEmptyComponent={
                <View className="items-center rounded-2xl border border-dashed border-border px-6 py-10">
                  <Text tone="muted" className="text-center">
                    {t(`proBookings.empty.${tab}`)}
                  </Text>
                </View>
              }
              ListFooterComponent={<AfterEventCard past={byTab.past} />}
            />
          </>
        )}
      </QueryState>
    </SafeAreaView>
  );
}
