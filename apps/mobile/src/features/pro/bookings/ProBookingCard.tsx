import {
  formatPrice,
  type BookingSummary,
  type ProviderBookingTab,
  type QuoteRequestSummary,
} from '@afro/common';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronRight,
  FileText,
  MessageCircle,
  MessageSquare,
  Star,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Button, Card, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { bookingStatus } from '../../bookings/bookingStatus';
import { useWhen } from '../../events/useWhen';
import { conversationHref } from '../../messaging/conversationHref';
import { requestHref } from '../../requests/requestHref';
import { clientName } from '../clientName';
import { REQUEST_PHOTOS } from '../requestPhotos';

/**
 * Une réservation : photo, « type · client », date, ville et invités, état et montant ; elle ouvre le détail de la
 * demande. À venir : « Dans N jours », Message et Détails. Passée : la note reçue, ou « Avis à répondre ».
 */
export function ProBookingCard({
  summary,
  request: requestSummary,
  tab,
  today,
}: {
  summary: BookingSummary;
  /** La demande d'origine (absente si elle n'a pas pu être chargée). */
  request?: QuoteRequestSummary;
  tab: ProviderBookingTab;
  today: string;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const when = useWhen()(summary.booking.eventDate, today);
  const { booking, client, review } = summary;
  const request = requestSummary?.request;
  const conversationId = requestSummary?.conversationId;
  const upcoming = tab === 'upcoming';
  const name = clientName(client);
  const type = request ? t(`eventTypes.${request.eventType}`) : t('proBookings.event');
  const title = `${type} · ${name}`;
  const detail = [
    eventDay(booking.eventDate, locale),
    request?.eventCity,
    request?.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const price = formatPrice(booking.totalAmount, locale);
  const status = bookingStatus(booking);
  /** L'avis remplace l'état d'une réservation passée. */
  const shownReview = tab === 'past' ? review : undefined;
  const whenLabel = when.charAt(0).toUpperCase() + when.slice(1);
  const stateLabel = shownReview
    ? shownReview.providerReply
      ? t('proBookings.reviewReceivedLabel', { rating: shownReview.rating })
      : t('proBookings.reviewToAnswer')
    : status.label;
  const openDetails = () => router.push(requestHref(booking.quoteRequestId, 'provider'));

  return (
    <Card className="gap-3 rounded-2xl p-3.5">
      <Pressable
        testID="booking-card"
        accessibilityRole="button"
        accessibilityLabel={[title, detail, stateLabel, upcoming ? whenLabel : undefined, price]
          .filter(Boolean)
          .join(', ')}
        onPress={openDetails}
        className="gap-2.5 active:opacity-70"
      >
        <View className="flex-row items-center gap-3">
          <Image
            source={REQUEST_PHOTOS[request?.eventType ?? 'other']}
            contentFit="cover"
            style={{ width: 56, height: 56, borderRadius: 14 }}
          />
          <View className="min-w-0 flex-1">
            <Text weight="bold" numberOfLines={2}>
              {title}
            </Text>
            <Text size="xs" tone="muted">
              {detail}
            </Text>
          </View>
          <ChevronRight size={20} color={colors['muted-foreground']} />
        </View>
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1 flex-row flex-wrap items-center gap-1.5">
            {!shownReview ? (
              <Badge
                variant={status.tone}
                icon={
                  status.tone === 'success' ? <Check size={13} color={colors.success} /> : undefined
                }
              >
                {status.label}
              </Badge>
            ) : shownReview.providerReply ? (
              <Badge variant="success" icon={<Stars rating={shownReview.rating} />}>
                {t('proBookings.reviewReceived')}
              </Badge>
            ) : (
              <Badge variant="warning" icon={<MessageSquare size={13} color={colors.warning} />}>
                {t('proBookings.reviewToAnswer')}
              </Badge>
            )}
            {upcoming ? <Badge>{whenLabel}</Badge> : null}
          </View>
          <Text size="sm" weight="bold">
            {price}
          </Text>
        </View>
      </Pressable>
      {upcoming ? (
        <View className="flex-row gap-2">
          {conversationId ? (
            <Button
              variant="ghost"
              size="md"
              className="flex-1 px-2"
              accessibilityLabel={t('proRequests.writeTo', { name })}
              icon={<MessageCircle size={18} color={colors.foreground} />}
              onPress={() => router.push(conversationHref(conversationId, 'provider'))}
            >
              {t('bookings.message')}
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="md"
            className="flex-1 px-2"
            accessibilityLabel={t('proBookings.detailsOf', { name })}
            icon={<FileText size={18} color={colors.primary} />}
            onPress={openDetails}
          >
            {t('proBookings.details')}
          </Button>
        </View>
      ) : null}
    </Card>
  );
}

/** La note en étoiles (la carte la dit déjà en toutes lettres). */
function Stars({ rating }: { rating: number }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={13}
          color={colors.success}
          fill={n <= rating ? colors.success : 'transparent'}
        />
      ))}
    </View>
  );
}
