import { formatPrice, useQuoteRequests, type QuoteRequestSummary } from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import emptyImage from '../../../assets/images/aucun-resultat.webp';
import { AppearItem } from '@/components/AppearItem';
import { QueryState } from '@/components/QueryState';
import { Badge, Button, EmptyState, Heading, Photo, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { shortDay } from '@/lib/dates';
import { requestStatus } from '../messaging/requestStatus';
import { TAB_BAR_SPACE } from '../navigation/GlassTabBar';
import { useCollapseOnScroll } from '../navigation/useCollapseOnScroll';
import { requestHref } from './requestHref';
import { REQUEST_TABS, requestTab, type RequestTab } from './requestTab';
import { useThemeColors } from '@/theme/useTheme';

/** Le texte de chaque onglet, et celui de sa liste vide. */
const TEXTS = {
  open: { tab: 'requests.tabOpen', empty: 'requests.emptyOpen' },
  booked: { tab: 'requests.tabBooked', empty: 'requests.emptyBooked' },
  closed: { tab: 'requests.tabClosed', empty: 'requests.emptyClosed' },
} as const;

/**
 * « Mes demandes » du client (C2), comme sur le site : une carte par prestataire, en trois onglets (en cours,
 * réservées, terminées) ; en haut à droite, « Mes réservations » (C5, lot M11).
 * Côté prestataire, voir `features/pro/requests/ProRequestsScreen.tsx`.
 */
export function RequestsScreen({
  withBack = false,
}: {
  /** Ouvert par-dessus les onglets (client, depuis Profil) : un bouton « Retour » avant le titre. */
  withBack?: boolean;
}) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const router = useRouter();
  const requests = useQuoteRequests('client');
  const onScroll = useCollapseOnScroll();
  const [tab, setTab] = useState<RequestTab>('open');

  const all = requests.data ?? [];
  const count = (value: RequestTab) =>
    all.filter((r) => requestTab(r.request.status) === value).length;
  const shown = all.filter((r) => requestTab(r.request.status) === tab);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-5 pt-2">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1 flex-row items-center gap-3">
            {withBack ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/compte'))}
                className="min-h-touch min-w-touch items-center justify-center rounded-full border border-border bg-card"
              >
                <ChevronLeft size={22} color={colors.foreground} />
              </Pressable>
            ) : null}
            <Heading className="shrink">{t('requests.title')}</Heading>
          </View>
          <Button variant="secondary" size="sm" onPress={() => router.push('/reservations')}>
            {t('requests.myBookings')}
          </Button>
        </View>
        <View
          accessibilityRole="tablist"
          accessibilityLabel={t('requests.tabs')}
          className="mt-3.5 flex-row gap-1 rounded-full bg-muted p-1"
        >
          {REQUEST_TABS.map((value) => {
            const on = tab === value;
            const n = count(value);
            const label = t(TEXTS[value].tab);
            return (
              <Pressable
                key={value}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => setTab(value)}
                className={cn('flex-1 items-center rounded-full py-2', on && 'bg-card')}
              >
                <Text size="xs" weight="bold" tone={on ? 'default' : 'muted'}>
                  {n > 0 ? t('requests.tabCount', { label, count: n }) : label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <QueryState
        isPending={requests.isPending}
        isError={requests.isError}
        onRetry={() => void requests.refetch()}
        loadingLabel={t('requests.loading')}
      >
        <FlatList
          data={shown}
          keyExtractor={(item) => item.request.id}
          accessibilityLabel={t('requests.list')}
          renderItem={({ item, index }) => (
            <AppearItem index={index}>
              <RequestCard summary={item} />
            </AppearItem>
          )}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerClassName="gap-2.5 px-5 pt-3.5"
          contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={requests.isRefetching}
              onRefresh={() => void requests.refetch()}
            />
          }
          ListEmptyComponent={
            <EmptyState
              className="flex-1"
              image={emptyImage}
              title={t(TEXTS[tab].empty)}
              description={t('requests.emptyHint')}
              action={
                <Button size="md" onPress={() => router.navigate('/')}>
                  {t('requests.findProvider')}
                </Button>
              }
            />
          }
        />
      </QueryState>
    </SafeAreaView>
  );
}

function RequestCard({ summary }: { summary: QuoteRequestSummary }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const { request, provider, latestQuote } = summary;
  const name = provider.displayName;
  const status = requestStatus(request, 'client');
  const event = [
    t(`eventTypes.${request.eventType}`),
    shortDay(request.eventDate, locale),
    request.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const quote =
    latestQuote && latestQuote.status !== 'superseded'
      ? t('requests.quoteTotal', { total: formatPrice(latestQuote.totalAmount, locale) })
      : undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, status.label, event, quote].filter(Boolean).join(', ')}
      onPress={() => router.push(requestHref(request.id))}
      className="flex-row gap-3 rounded-2xl border border-border bg-card p-2.5 active:opacity-80"
    >
      <Photo uri={provider.coverUrl} className="h-[72px] w-[72px] rounded-xl" />
      <View className="min-w-0 flex-1 justify-center gap-1">
        <View className="flex-row items-start justify-between gap-2">
          <Text size="sm" weight="bold" numberOfLines={1} className="shrink">
            {name}
          </Text>
          <Badge variant={status.tone}>{status.label}</Badge>
        </View>
        <Text size="xs" tone="muted" numberOfLines={1}>
          {event}
        </Text>
        {quote ? (
          <Text size="xs" weight="semibold" tone="primary">
            {quote}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
