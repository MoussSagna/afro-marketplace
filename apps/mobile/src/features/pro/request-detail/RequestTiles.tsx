import {
  dayAvailability,
  useMyProviderProfile,
  useMyUnavailabilities,
  type DayAvailability,
  type QuoteRequest,
} from '@afro/common';
import {
  CalendarCheck,
  CalendarDays,
  MapPin,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { longDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetLabel } from '../../requests/useBudgetLabel';

/** Les 6 cases d'une demande, deux par ligne. */
export function RequestTiles({
  request,
  ownBookingId,
}: {
  request: QuoteRequest;
  /** La réservation née de cette demande : elle ne rend pas le jour « complet ». */
  ownBookingId?: string;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const budgetLabel = useBudgetLabel();
  const notSpecified = t('proRequests.notSpecified');
  const hasBudget = request.budgetMin !== undefined || request.budgetMax !== undefined;
  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        <Tile
          icon={CalendarDays}
          label={t('requests.date')}
          value={longDay(request.eventDate, locale)}
        />
        <Tile
          icon={MapPin}
          label={t('requests.place')}
          value={`${request.eventCity} (${request.eventPostalCode})`}
        />
      </View>
      <View className="flex-row gap-2">
        <Tile
          icon={Users}
          label={t('requests.guests')}
          value={
            request.guestCount
              ? t('proRequests.guests', { count: request.guestCount })
              : notSpecified
          }
        />
        <Tile
          icon={Wallet}
          label={t('requests.budget')}
          value={hasBudget ? budgetLabel(request) : notSpecified}
        />
      </View>
      <View className="flex-row gap-2">
        <Tile
          icon={User}
          label={t('proRequests.organisedBy')}
          value={t(`clientTypes.${request.clientType}`)}
        />
        <DayTile date={request.eventDate} ownBookingId={ownBookingId} />
      </View>
    </View>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  valueClassName,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  const colors = useThemeColors();
  return (
    <View
      accessible
      accessibilityLabel={`${label} : ${value}`}
      className="flex-1 gap-0.5 rounded-2xl border border-border bg-card px-3 py-2.5"
    >
      <View className="flex-row items-center gap-1.5">
        <Icon size={15} color={colors['muted-foreground']} />
        <Text size="xs" weight="semibold" tone="muted">
          {label}
        </Text>
      </View>
      <Text size="sm" weight="bold" className={valueClassName}>
        {value}
      </Text>
    </View>
  );
}

const DAY_TONES: Record<DayAvailability['kind'], string> = {
  free: 'text-success',
  partly: 'text-warning',
  full: 'text-destructive',
  blocked: 'text-destructive',
};

/** « Ce jour-là » : libre ou non, d'après l'agenda (jours bloqués et réservations à cette date). */
function DayTile({ date, ownBookingId }: { date: string; ownBookingId?: string }) {
  const { t } = useTranslation();
  const unavailabilities = useMyUnavailabilities({ from: date, to: date });
  const profile = useMyProviderProfile();
  const label = t('proRequests.thatDay');
  if (!unavailabilities.data || !profile.data)
    return <Tile icon={CalendarCheck} label={label} value="…" />;
  const day = dayAvailability(
    unavailabilities.data,
    date,
    profile.data.profile.maxBookingsPerDay,
    ownBookingId,
  );
  return (
    <Tile
      icon={CalendarCheck}
      label={label}
      value={
        day.kind === 'partly'
          ? t('proRequests.dayPartly', { count: day.count })
          : t(`proRequests.day.${day.kind}`)
      }
      valueClassName={DAY_TONES[day.kind]}
    />
  );
}
