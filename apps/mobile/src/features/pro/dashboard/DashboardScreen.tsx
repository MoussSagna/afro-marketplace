import {
  useBookings,
  useMyProviderProfile,
  useMyReviews,
  useOpportunities,
  useProviderDashboard,
  useProviderGettingStarted,
  useQuoteRequests,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { Eye } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { QueryState } from '@/components/QueryState';
import { Avatar, Badge, Button, Heading, Text } from '@/components/ui';
import { useSessionStore } from '@/stores/session';
import { useColorSchemeName, useThemeColors } from '@/theme/useTheme';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import { useCollapseOnScroll } from '../../navigation/useCollapseOnScroll';
import { profileHref } from '../../providers/profileHref';
import { GettingStartedCard } from '../../tutorial/GettingStartedCard';
import { hideGettingStarted } from '../../tutorial/gettingStarted';
import { OpportunitiesBanner } from '../opportunities/OpportunitiesBanner';
import { CompleteProfileCard } from './CompleteProfileCard';
import { DashboardStats } from './DashboardStats';
import { NextDates } from './NextDates';
import { Performance } from './Performance';
import { ProfileStatusBanner } from './ProfileStatusBanner';
import { PromoCard } from './PromoCard';
import { RecentRequests } from './RecentRequests';

/**
 * Le tableau de bord du prestataire (S2), premier onglet du prestataire, comme le site sur téléphone (sprint T1) :
 * - le logo, la salutation, « Voir ma page publique » et, si la fiche n'est pas en ligne, un bandeau ;
 *   compte neuf : la carte « Premiers pas » à la place du bandeau ;
 * - 4 chiffres, qui mènent chacun à leur écran ; « 2 besoins pour toi » s'il y a des opportunités ;
 * - les demandes récentes, « Complète ta fiche », les prochaines dates et l'activité des 30 derniers jours.
 * Les calculs sont dans `@afro/common` (rules/providerDashboard.ts et providerWeek.ts).
 */
export function DashboardScreen({ now = new Date() }: { now?: Date }) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const scheme = useColorSchemeName();
  const user = useSessionStore((s) => s.user);
  const dashboard = useProviderDashboard();
  const profile = useMyProviderProfile();
  const requests = useQuoteRequests('provider');
  const bookings = useBookings('provider');
  const reviews = useMyReviews();
  const opportunities = useOpportunities();
  const gettingStarted = useProviderGettingStarted({
    pending: user?.gettingStartedPending === true,
    hide: hideGettingStarted,
  });
  const onScroll = useCollapseOnScroll();
  const data = dashboard.data;
  const provider = profile.data?.profile;
  const refresh = () => {
    for (const query of [dashboard, profile, requests, bookings, reviews, opportunities])
      void query.refetch();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <QueryState
        isPending={dashboard.isPending}
        isError={dashboard.isError}
        onRetry={() => void dashboard.refetch()}
        loadingLabel={t('pro.loading')}
      >
        <ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerClassName="gap-5 px-5 pt-2"
          contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
          refreshControl={
            <RefreshControl refreshing={dashboard.isRefetching} onRefresh={refresh} />
          }
        >
          <View className="flex-row items-center justify-between">
            <View className="gap-1.5">
              <Logo variant={scheme === 'dark' ? 'light' : 'default'} height={28} />
              <Badge>{t('pro.space')}</Badge>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('account.screenTitle')}
              onPress={() => router.push('/pro/compte')}
              className="rounded-full active:opacity-80"
            >
              <Avatar name={`${user?.firstName ?? ''} ${user?.lastName ?? ''}`} />
            </Pressable>
          </View>

          <View className="gap-1">
            <Heading>{t('pro.hello', { name: user?.firstName ?? '' })}</Heading>
            <Text size="sm" tone="muted">
              {t('pro.intro')}
            </Text>
          </View>
          {provider?.status === 'published' ? (
            <Button
              variant="outline"
              size="md"
              fullWidth
              icon={<Eye size={18} color={colors.primary} />}
              onPress={() => router.push(profileHref(provider.slug))}
            >
              {t('pro.publicPage')}
            </Button>
          ) : null}
          {gettingStarted.visible ? (
            <GettingStartedCard
              title={t('gettingStarted.providerTitle')}
              steps={gettingStarted.steps}
              onDismiss={gettingStarted.dismiss}
            />
          ) : provider ? (
            <ProfileStatusBanner status={provider.status} />
          ) : null}

          {data ? (
            <>
              <DashboardStats
                dashboard={data}
                requests={requests.data ?? []}
                bookings={bookings.data ?? data.upcomingBookings}
                reviews={reviews.data ?? []}
                now={now}
              />
              <OpportunitiesBanner />
              <RecentRequests requests={data.recentRequests} />
              {profile.data ? <CompleteProfileCard details={profile.data} /> : null}
              <NextDates bookings={bookings.data ?? data.upcomingBookings} now={now} />
              {requests.data ? (
                <Performance
                  requests={requests.data}
                  now={now}
                  responseTimeHours={provider?.responseTimeHours}
                />
              ) : null}
              <PromoCard />
            </>
          ) : null}
        </ScrollView>
      </QueryState>
    </SafeAreaView>
  );
}
