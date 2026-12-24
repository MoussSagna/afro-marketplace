import {
  groupClientReviews,
  useBookings,
  type BookingSummary,
  type ReviewedBooking,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import emptyImage from '../../../assets/images/aucun-resultat.webp';
import { QueryState } from '@/components/QueryState';
import {
  BackHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  Heading,
  Photo,
  Rating,
  Text,
} from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDay } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { reviewHref } from '../bookings/reviewHref';
import { profileHref } from '../providers/profileHref';
import { SubRatings } from './SubRatings';

/**
 * « Mes avis » (report M-21 du site), ouvert depuis « Mon compte » : les prestations terminées qui attendent un
 * avis, puis les avis déjà écrits, avec la réponse du prestataire. Tout vient des réservations (chacune porte
 * son avis) : pas d'appel en plus.
 */
export function MyReviewsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const bookings = useBookings('client');
  const userId = useSessionStore((s) => s.user?.id ?? '');
  const { toReview, reviewed } = groupClientReviews(bookings.data ?? [], userId);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title={t('myReviews.title')} />
      <QueryState
        isPending={bookings.isPending}
        isError={bookings.isError}
        onRetry={() => void bookings.refetch()}
        loadingLabel={t('myReviews.loading')}
      >
        {toReview.length === 0 && reviewed.length === 0 ? (
          <EmptyState
            className="flex-1"
            image={emptyImage}
            title={t('myReviews.emptyTitle')}
            description={t('myReviews.emptyHint')}
            action={
              <Button size="md" onPress={() => router.push('/reservations')}>
                {t('myReviews.seeBookings')}
              </Button>
            }
          />
        ) : (
          <ScrollView
            contentContainerClassName="gap-3 px-5 pb-10 pt-2"
            refreshControl={
              <RefreshControl
                refreshing={bookings.isRefetching}
                onRefresh={() => void bookings.refetch()}
              />
            }
          >
            {toReview.length > 0 ? (
              <>
                <Heading level={3}>{t('myReviews.toReview', { total: toReview.length })}</Heading>
                {toReview.map((summary) => (
                  <ToReviewCard key={summary.booking.id} summary={summary} />
                ))}
              </>
            ) : null}
            <Heading level={3} className={toReview.length > 0 ? 'mt-4' : undefined}>
              {t('myReviews.reviewed', { total: reviewed.length })}
            </Heading>
            {reviewed.length === 0 ? (
              <Text size="sm" tone="muted">
                {t('myReviews.noneReviewed')}
              </Text>
            ) : (
              reviewed.map((summary) => <ReviewCard key={summary.review.id} summary={summary} />)
            )}
          </ScrollView>
        )}
      </QueryState>
    </SafeAreaView>
  );
}

/** Le prestataire et le jour de la prestation ; un appui ouvre sa fiche. */
function ProviderLine({ booking, provider }: BookingSummary) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const when = t('myReviews.serviceOn', { date: shortDay(booking.eventDate, locale) });
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${provider.displayName}, ${when}`}
      onPress={() => router.push(profileHref(provider.slug))}
      className="flex-row items-center gap-3 active:opacity-80"
    >
      <Photo uri={provider.coverUrl} className="h-12 w-12 rounded-xl" />
      <View className="min-w-0 flex-1">
        <Text size="sm" weight="bold" numberOfLines={1}>
          {provider.displayName}
        </Text>
        <Text size="xs" tone="muted">
          {when}
        </Text>
      </View>
    </Pressable>
  );
}

/** Une prestation terminée, sans avis : le bouton ouvre le formulaire. */
function ToReviewCard({ summary }: { summary: BookingSummary }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Card className="gap-3 p-3.5">
      <ProviderLine {...summary} />
      <Button
        size="sm"
        fullWidth
        accessibilityLabel={`${t('bookings.review')} ${summary.provider.displayName}`}
        onPress={() => router.push(reviewHref(summary.booking.id))}
      >
        {t('bookings.review')}
      </Button>
    </Card>
  );
}

/** Un avis écrit : la note, le commentaire et la réponse du prestataire. Il ne se modifie pas. */
function ReviewCard({ summary }: { summary: ReviewedBooking }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { provider, review } = summary;
  return (
    <Card className="gap-2.5 p-3.5">
      <ProviderLine {...summary} />
      <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <Rating value={review.rating} />
        <Text size="xs" tone="muted">
          {t('myReviews.writtenOn', { date: shortDay(review.createdAt.slice(0, 10), locale) })}
        </Text>
        {review.status === 'hidden' ? <Badge>{t('proReviews.hidden')}</Badge> : null}
      </View>
      {review.subRatings ? <SubRatings subRatings={review.subRatings} /> : null}
      {review.comment ? <Text size="sm">{review.comment}</Text> : null}
      {review.providerReply ? (
        <View className="border-l-2 border-accent pl-3">
          <Text size="xs" weight="bold">
            {t('myReviews.replyFrom', { name: provider.displayName })}
          </Text>
          <Text size="sm" tone="muted">
            {review.providerReply}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}
