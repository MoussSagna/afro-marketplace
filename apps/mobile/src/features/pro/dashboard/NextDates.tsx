import {
  formatPrice,
  LAST_PROVIDER_WEEK,
  providerWeek,
  providerWeekDays,
  useMyUnavailabilities,
  type BookingSummary,
  type ProviderWeekDay,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { dateBlock, longDay, shortDate, shortWeekday, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { clientName } from '../clientName';
import { DashboardSection } from './DashboardSection';

/**
 * « Prochaines dates » : 7 jours à partir d'aujourd'hui (point ocre = réservé, barré = bloqué), des flèches pour
 * les 7 suivants, puis la réservation à venir. Le calcul est commun avec le site (`providerWeek`).
 */
export function NextDates({ bookings, now }: { bookings: BookingSummary[]; now: Date }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const [week, setWeek] = useState(0);
  const today = todayIso(now);
  const dates = providerWeekDays(today, week);
  const from = dates[0]!;
  const to = dates[6]!;
  const blocked = useMyUnavailabilities({ from, to }).data ?? [];
  const { days, next } = providerWeek({
    today,
    week,
    bookings,
    blockedDates: blocked.map((u) => u.date),
  });

  return (
    <DashboardSection
      title={t('pro.nextDates')}
      link={{ label: t('pro.openAgenda'), onPress: () => router.navigate('/pro/agenda') }}
    >
      <View className="mb-1 flex-row items-center justify-between">
        <WeekArrow
          icon={ChevronLeft}
          label={t('pro.previousWeek')}
          disabled={week === 0}
          onPress={() => setWeek((w) => w - 1)}
        />
        <Text size="sm" weight="bold" accessibilityLiveRegion="polite">
          {t('pro.week', { from: shortDate(from, locale), to: shortDate(to, locale) })}
        </Text>
        <WeekArrow
          icon={ChevronRight}
          label={t('pro.nextWeek')}
          disabled={week >= LAST_PROVIDER_WEEK}
          onPress={() => setWeek((w) => w + 1)}
        />
      </View>
      <View className="flex-row">
        {days.map((day) => (
          <WeekDay key={day.date} day={day} isToday={day.date === today} />
        ))}
      </View>
      <View className="mt-3 border-t border-border pt-3">
        {next ? (
          <NextBooking summary={next} />
        ) : (
          <Text size="sm" tone="muted">
            {t(week === 0 ? 'pro.noNextDates' : 'pro.noWeekDates')}
          </Text>
        )}
      </View>
    </DashboardSection>
  );
}

function WeekArrow({
  icon: Icon,
  label,
  disabled,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  disabled: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full active:bg-muted',
        disabled && 'opacity-30',
      )}
    >
      <Icon size={20} color={colors.foreground} />
    </Pressable>
  );
}

function WeekDay({ day, isToday }: { day: ProviderWeekDay; isToday: boolean }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const blocked = day.state === 'blocked';
  return (
    <View
      testID="week-day"
      accessible
      accessibilityLabel={`${longDay(day.date, locale)}, ${t(`pro.dayState.${day.state}`)}`}
      className="flex-1 items-center gap-1"
    >
      <Text size="caption" weight="semibold" tone="muted">
        {shortWeekday(day.date, locale)}
      </Text>
      <View
        className={cn(
          'h-10 w-10 items-center justify-center rounded-full',
          isToday && 'bg-foreground',
        )}
      >
        <Text
          size="sm"
          weight="bold"
          className={cn(
            isToday && 'text-background',
            blocked && 'line-through',
            blocked && !isToday && 'text-muted-foreground',
          )}
        >
          {Number(day.date.slice(8))}
        </Text>
      </View>
      <View className={cn('h-1.5 w-1.5 rounded-full', day.state === 'booked' && 'bg-ochre')} />
    </View>
  );
}

/** La réservation à venir : pastille « 26 DÉC. », la cliente, le lieu, le montant et l'état. */
function NextBooking({ summary }: { summary: BookingSummary }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { booking, client } = summary;
  const block = dateBlock(booking.eventDate, locale);
  const price = formatPrice(booking.totalAmount, locale);
  const status = t(`bookingStatus.${booking.status}`);
  const name = clientName(client);
  return (
    <View
      testID="next-booking"
      accessible
      accessibilityLabel={`${longDay(booking.eventDate, locale)}, ${name}, ${booking.eventAddress}, ${price}, ${status}`}
      className="flex-row items-center gap-3"
    >
      <View className="w-12 items-center rounded-xl bg-muted py-1.5">
        <Text weight="bold">{block.day}</Text>
        <Text size="caption" tone="muted">
          {block.month}
        </Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text size="sm" weight="bold" numberOfLines={1}>
          {name}
        </Text>
        <Text size="xs" tone="muted" numberOfLines={1}>
          {booking.eventAddress}
        </Text>
        <Text size="xs" tone="muted">
          {price}
        </Text>
      </View>
      <Badge variant="success" className="self-center">
        {status}
      </Badge>
    </View>
  );
}
