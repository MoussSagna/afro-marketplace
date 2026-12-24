import {
  formatPrice,
  type BookingSummary,
  type ProviderAgendaDay,
  type ProviderAgendaEntry,
  type QuoteRequestSummary,
} from '@afro/common';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { CalendarCheck, CalendarX2, Check, ChevronRight, Clock } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Button, Card, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { dayTitle } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { bookingStatus } from '../../bookings/bookingStatus';
import { requestHref } from '../../requests/requestHref';
import { useBudgetLabel } from '../../requests/useBudgetLabel';
import { clientName } from '../clientName';
import { REQUEST_PHOTOS } from '../requestPhotos';

type AgendaDayDetailProps = {
  day: string;
  past: boolean;
  entries?: ProviderAgendaDay;
  blocked: boolean;
  /** Le nombre de réservations accepté par jour (absent tant que le profil charge). */
  max?: number;
  bookings: readonly BookingSummary[];
  requests: readonly QuoteRequestSummary[];
  busy: boolean;
  /** Bloque le jour, ou le débloque. */
  onToggle(): void;
};

/**
 * Le jour choisi, sous le calendrier : ses réservations et demandes, ou « Bloquer ce jour » / « Débloquer ce jour ».
 * Un jour déjà réservé ou demandé ne se bloque pas : il faut d'abord répondre au client.
 */
export function AgendaDayDetail({
  day,
  past,
  entries,
  blocked,
  max,
  bookings,
  requests,
  busy,
  onToggle,
}: AgendaDayDetailProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const booked = entries?.bookings.length ?? 0;
  const all = [...(entries?.bookings ?? []), ...(entries?.pending ?? [])];

  const status = () => {
    if (booked > 0) return t('agenda.bookedOf', { booked, count: max ?? booked });
    if (all.length > 0) return t('agenda.pending');
    if (blocked) return t('agenda.blocked');
    return t(past ? 'agenda.past' : 'agenda.free');
  };
  const ToggleIcon = blocked ? CalendarCheck : CalendarX2;

  return (
    <View className="mt-1 gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <Heading level={3} className="flex-1" accessibilityLiveRegion="polite">
          {dayTitle(day, locale)}
        </Heading>
        <Text size="xs" weight="semibold" tone="muted">
          {status()}
        </Text>
      </View>
      {all.length > 0 ? (
        all.map((entry) => (
          <EntryCard
            key={`${entry.kind}-${entry.quoteRequestId}`}
            entry={entry}
            booking={bookings.find(
              ({ booking }) =>
                booking.quoteRequestId === entry.quoteRequestId && booking.status !== 'cancelled',
            )}
            summary={requests.find(({ request }) => request.id === entry.quoteRequestId)}
          />
        ))
      ) : (
        <Card className="gap-3 rounded-2xl p-4">
          <Text size="sm" tone="muted">
            {t(past ? 'agenda.pastHint' : blocked ? 'agenda.blockedHint' : 'agenda.freeHint')}
          </Text>
          {past ? null : (
            <Button
              variant="outline"
              size="md"
              fullWidth
              disabled={busy}
              icon={<ToggleIcon size={18} color={colors.primary} />}
              onPress={onToggle}
            >
              {t(blocked ? 'agenda.unblock' : 'agenda.block')}
            </Button>
          )}
        </Card>
      )}
    </View>
  );
}

/** Une réservation ou une demande du jour : elle ouvre le détail de la demande. */
function EntryCard({
  entry,
  booking,
  summary,
}: {
  entry: ProviderAgendaEntry;
  booking?: BookingSummary;
  summary?: QuoteRequestSummary;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const budgetLabel = useBudgetLabel();
  const request = summary?.request;
  const client = summary?.client ?? booking?.client;
  const title = `${t(`eventTypes.${entry.eventType}`)} · ${client ? clientName(client) : entry.clientFirstName}`;
  const detail = [
    request?.eventCity,
    request?.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const isBooking = entry.kind === 'booking' && booking !== undefined;
  const status = isBooking
    ? bookingStatus(booking.booking)
    : {
        label: t(entry.requestStatus === 'quoted' ? 'agenda.quoteSent' : 'agenda.toProcess'),
        tone: 'warning' as const,
      };
  const amount = isBooking
    ? formatPrice(booking.booking.totalAmount, locale)
    : request && budgetLabel(request);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, detail, status.label, amount].filter(Boolean).join(', ')}
      onPress={() => router.push(requestHref(entry.quoteRequestId, 'provider'))}
      className="active:opacity-80"
    >
      <Card className="gap-2.5 rounded-2xl p-3.5">
        <View className="flex-row items-center gap-3">
          <Image
            source={REQUEST_PHOTOS[entry.eventType]}
            contentFit="cover"
            style={{ width: 56, height: 56, borderRadius: 14 }}
          />
          <View className="min-w-0 flex-1">
            <Text weight="bold" numberOfLines={2}>
              {title}
            </Text>
            {detail ? (
              <Text size="xs" tone="muted">
                {detail}
              </Text>
            ) : null}
          </View>
          <ChevronRight size={20} color={colors['muted-foreground']} />
        </View>
        <View className="flex-row items-center justify-between gap-3">
          <Badge
            variant={status.tone}
            icon={
              status.tone === 'success' ? (
                <Check size={13} color={colors.success} />
              ) : status.tone === 'warning' ? (
                <Clock size={13} color={colors.warning} />
              ) : undefined
            }
          >
            {status.label}
          </Badge>
          {amount ? (
            <Text size="sm" weight="bold" className="shrink text-right">
              {amount}
            </Text>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}
