import {
  providerAgendaByDay,
  useBlockDate,
  useBookings,
  useMyProviderProfile,
  useMyUnavailabilities,
  useQuoteRequests,
  useUnblockDate,
} from '@afro/common';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryState } from '@/components/QueryState';
import { RoundIconButton } from '@/components/RoundIconButton';
import { Heading, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { monthRange, monthTitle, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import { useCollapseOnScroll } from '../../navigation/useCollapseOnScroll';
import { AgendaCalendar, AgendaLegend } from './AgendaCalendar';
import { AgendaDayDetail } from './AgendaDayDetail';
import { MaxPerDaySheet } from './MaxPerDaySheet';

const monthOf = (iso: string) => ({
  year: Number(iso.slice(0, 4)),
  month: Number(iso.slice(5, 7)) - 1,
});
const CHIP =
  'h-11 flex-row items-center gap-1.5 rounded-full border-[1.5px] border-border bg-card px-4 active:opacity-80';

/**
 * L'agenda du prestataire, comme le site sur téléphone (sprint T5) : le mois et ses points (réservé, en attente,
 * bloqué), puis le détail du jour choisi. Toucher un jour le sélectionne ; il se bloque avec le bouton du détail.
 */
export function AgendaScreen({ today = todayIso() }: { today?: string }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const { apiError } = useErrorText();
  const onScroll = useCollapseOnScroll();
  const [month, setMonth] = useState(() => monthOf(today));
  const [selected, setSelected] = useState(today);
  const [maxOpen, setMaxOpen] = useState(false);
  const range = monthRange(month.year, month.month);
  const unavailabilities = useMyUnavailabilities(range);
  const bookings = useBookings('provider');
  const requests = useQuoteRequests('provider');
  const max = useMyProviderProfile().data?.profile.maxBookingsPerDay;
  const block = useBlockDate();
  const unblock = useUnblockDate();
  const error = block.error ?? unblock.error;

  const inMonth = (day: string) => day >= range.from && day <= range.to;
  const isCurrentMonth = inMonth(today);
  const agenda = useMemo(
    () => providerAgendaByDay(bookings.data ?? [], requests.data ?? []),
    [bookings.data, requests.data],
  );
  const manualByDay = new Map(
    (unavailabilities.data ?? []).filter((u) => u.reason === 'manual').map((u) => [u.date, u]),
  );
  // Le jour choisi n'est pas dans le mois affiché : pas de détail.
  const current = inMonth(selected) ? selected : undefined;
  const manual = current ? manualByDay.get(current) : undefined;

  const monthDays = [...agenda].filter(([day]) => inMonth(day));
  const upcoming = monthDays
    .filter(([day]) => day >= today)
    .reduce((n, [, entries]) => n + entries.bookings.length, 0);
  const pending = monthDays.reduce((n, [, entries]) => n + entries.pending.length, 0);
  const blocked = [...manualByDay.keys()].filter(inMonth).length;

  const move = (delta: number) => {
    const next = new Date(Date.UTC(month.year, month.month + delta, 1));
    setMonth({ year: next.getUTCFullYear(), month: next.getUTCMonth() });
  };
  const select = (day: string) => {
    // L'erreur d'un blocage raté ne concerne que le jour d'avant.
    block.reset();
    unblock.reset();
    setSelected(day);
  };
  const refresh = () => {
    void unavailabilities.refetch();
    void bookings.refetch();
    void requests.refetch();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerClassName="gap-3 px-5 pt-2"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
        refreshControl={<RefreshControl refreshing={bookings.isRefetching} onRefresh={refresh} />}
      >
        <View className="flex-row items-center gap-2">
          <RoundIconButton
            icon={ChevronLeft}
            tone="foreground"
            label={t('calendar.previousMonth')}
            onPress={() => move(-1)}
          />
          <Heading level={2} className="flex-1 text-center" accessibilityLiveRegion="polite">
            {monthTitle(month.year, month.month, locale)}
          </Heading>
          <RoundIconButton
            icon={ChevronRight}
            tone="foreground"
            label={t('calendar.nextMonth')}
            onPress={() => move(1)}
          />
        </View>

        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isCurrentMonth }}
            disabled={isCurrentMonth}
            onPress={() => {
              setMonth(monthOf(today));
              select(today);
            }}
            className={cn(CHIP, isCurrentMonth && 'opacity-50')}
          >
            <Text size="sm" weight="bold">
              {t('agenda.today')}
            </Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setMaxOpen(true)} className={CHIP}>
            <SlidersHorizontal size={16} color={colors.foreground} />
            <Text size="sm" weight="bold">
              {max === undefined ? t('agenda.perDay') : t('agenda.maxPerDay', { count: max })}
            </Text>
          </Pressable>
        </View>

        <QueryState
          isPending={bookings.isPending || requests.isPending}
          isError={bookings.isError || requests.isError || unavailabilities.isError}
          onRetry={refresh}
          loadingLabel={t('agenda.loading')}
        >
          <AgendaLegend />
          <AgendaCalendar
            year={month.year}
            month={month.month}
            today={today}
            selected={current}
            agenda={agenda}
            blocked={manualByDay}
            onSelect={select}
          />
          {error ? (
            <Text size="sm" tone="destructive" accessibilityRole="alert">
              {apiError(error)}
            </Text>
          ) : null}
          {current ? (
            <AgendaDayDetail
              day={current}
              past={current < today}
              entries={agenda.get(current)}
              blocked={manual !== undefined}
              max={max}
              bookings={bookings.data ?? []}
              requests={requests.data ?? []}
              // Tant que les jours bloqués du mois chargent, on ne sait pas encore s'il est libre.
              busy={unavailabilities.isPending || block.isPending || unblock.isPending}
              onToggle={() => (manual ? unblock.mutate(manual.id) : block.mutate(current))}
            />
          ) : null}
          <Text size="xs" weight="semibold" tone="muted" className="text-center">
            {t('agenda.summary', {
              bookings: t('agenda.summaryBookings', { count: upcoming }),
              pending: t('agenda.summaryPending', { count: pending }),
              blocked: t('agenda.summaryBlocked', { count: blocked }),
            })}
          </Text>
        </QueryState>
      </ScrollView>
      <MaxPerDaySheet current={max} visible={maxOpen} onClose={() => setMaxOpen(false)} />
    </SafeAreaView>
  );
}
