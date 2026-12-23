import {
  acceptedThisMonth,
  daysToNextBooking,
  expiringSoonCount,
  formatPrice,
  reviewsAwaitingReply,
  type BookingSummary,
  type ProviderDashboard,
  type QuoteRequestSummary,
  type Review,
} from '@afro/common';
import { useRouter } from 'expo-router';
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  FileText,
  MessageSquare,
  Star,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn, formatRating } from '@/lib/cn';
import { todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';

type Tone = 'primary' | 'warning' | 'muted' | 'success';
const TONE_BG: Record<Tone, string> = {
  primary: 'bg-secondary',
  warning: 'bg-warning-muted',
  muted: 'bg-muted',
  success: 'bg-success-muted',
};

/** Les 4 chiffres, en 2 × 2. La petite ligne sous un chiffre alerte (ocre) ou rassure (vert). */
export function DashboardStats({
  dashboard,
  requests,
  bookings,
  reviews,
  now,
}: {
  dashboard: ProviderDashboard;
  requests: QuoteRequestSummary[];
  bookings: BookingSummary[];
  reviews: Pick<Review, 'status' | 'providerReply'>[];
  now: Date;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const { pendingRequestsCount: pending, upcomingBookingsCount: upcoming } = dashboard;
  const expiring = expiringSoonCount(
    requests.map((s) => s.request),
    now,
  );
  const daysToNext = daysToNextBooking(bookings, todayIso(now));
  const unanswered = reviewsAwaitingReply(reviews);
  const month = acceptedThisMonth(
    bookings.map((s) => s.booking),
    now,
  );

  return (
    <View accessibilityLabel={t('pro.stats')} className="gap-2.5">
      <View className="flex-row gap-2.5">
        <StatTile
          icon={FileText}
          tone="primary"
          value={String(pending)}
          label={t('pro.pending', { count: pending })}
          hint={
            expiring > 0 ? { icon: Clock, text: t('pro.expiring', { count: expiring }) } : undefined
          }
          onPress={() => router.navigate('/pro/demandes')}
        />
        {/* L'app n'a pas encore d'écran « Réservations » côté prestataire : elles sont dans l'agenda. */}
        <StatTile
          icon={CalendarCheck}
          tone="warning"
          value={String(upcoming)}
          label={t('pro.upcoming', { count: upcoming })}
          hint={
            daysToNext !== null
              ? {
                  icon: CalendarDays,
                  good: true,
                  text:
                    daysToNext === 0 ? t('pro.nextToday') : t('pro.nextIn', { count: daysToNext }),
                }
              : undefined
          }
          onPress={() => router.navigate('/pro/agenda')}
        />
      </View>
      <View className="flex-row gap-2.5">
        <StatTile
          icon={Star}
          tone="muted"
          value={dashboard.ratingCount > 0 ? formatRating(dashboard.ratingAverage) : '–'}
          label={
            dashboard.ratingCount > 0
              ? t('pro.rating', { count: dashboard.ratingCount })
              : t('pro.noRating')
          }
          hint={
            unanswered > 0
              ? { icon: MessageSquare, text: t('pro.unanswered', { count: unanswered }) }
              : undefined
          }
          onPress={() => router.push('/pro/avis')}
        />
        <StatTile
          icon={TrendingUp}
          tone="success"
          value={formatPrice(month.total, locale)}
          label={t('pro.acceptedMonth')}
          hint={
            month.count > 0
              ? {
                  icon: CalendarCheck,
                  good: true,
                  text: t('pro.acceptedBookings', { count: month.count }),
                }
              : undefined
          }
          onPress={() => router.navigate('/pro/agenda')}
        />
      </View>
    </View>
  );
}

function StatTile({
  icon: Icon,
  tone,
  value,
  label,
  hint,
  onPress,
}: {
  icon: LucideIcon;
  tone: Tone;
  value: string;
  label: string;
  hint?: { text: string; icon: LucideIcon; good?: boolean };
  onPress(): void;
}) {
  const colors = useThemeColors();
  const HintIcon = hint?.icon;
  const hintTone = hint?.good ? 'success' : 'warning';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[`${value} ${label}`, hint?.text].filter(Boolean).join(', ')}
      onPress={onPress}
      className="flex-1 gap-1 rounded-2xl border border-border bg-card p-3.5 active:opacity-80"
    >
      <View className="flex-row items-center gap-2.5">
        <View className={cn('h-9 w-9 items-center justify-center rounded-full', TONE_BG[tone])}>
          <Icon size={18} color={colors[tone === 'muted' ? 'primary' : tone]} />
        </View>
        <Text
          weight="bold"
          numberOfLines={1}
          adjustsFontSizeToFit
          className="flex-1 text-[24px] leading-8"
        >
          {value}
        </Text>
      </View>
      <Text size="xs" tone="muted">
        {label}
      </Text>
      {hint && HintIcon ? (
        <View className="flex-row items-center gap-1">
          <HintIcon size={13} color={colors[hintTone]} />
          <Text
            size="caption"
            weight="bold"
            className={cn('shrink', hint.good ? 'text-success' : 'text-warning')}
          >
            {hint.text}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
