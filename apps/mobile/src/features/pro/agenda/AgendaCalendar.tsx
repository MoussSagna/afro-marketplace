import type { ProviderAgendaDay } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Card, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { isoDay, longDay, monthGrid, weekdayInitials } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';

type AgendaCalendarProps = {
  year: number;
  /** 0 = janvier. */
  month: number;
  today: string;
  selected?: string;
  agenda: ReadonlyMap<string, ProviderAgendaDay>;
  /** Les jours bloqués par le prestataire. */
  blocked: ReadonlyMap<string, unknown>;
  onSelect(day: string): void;
};

/** Le mois, compact : un point brun pour un jour réservé, jaune pour une demande en attente, hachures si bloqué. */
export function AgendaCalendar({
  year,
  month,
  today,
  selected,
  agenda,
  blocked,
  onSelect,
}: AgendaCalendarProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();

  /** « lundi 14 décembre 2026 : réservé (1) » */
  const describe = (iso: string) => {
    const day = longDay(iso, locale);
    const entries = agenda.get(iso);
    if (entries?.bookings.length)
      return t('agenda.dayBooked', { day, count: entries.bookings.length });
    if (entries?.pending.length)
      return t('agenda.dayPending', { day, count: entries.pending.length });
    if (blocked.has(iso)) return t('agenda.dayBlocked', { day });
    return t(iso < today ? 'agenda.dayPast' : 'agenda.dayFree', { day });
  };

  return (
    <Card className="rounded-2xl p-2">
      <View className="flex-row" importantForAccessibility="no-hide-descendants">
        {weekdayInitials(locale).map((initial, index) => (
          <Text
            key={index}
            size="caption"
            weight="bold"
            tone="muted"
            className="flex-1 text-center"
          >
            {initial}
          </Text>
        ))}
      </View>
      <View accessibilityLabel={t('agenda.grid')} className="mt-1 flex-row flex-wrap">
        {monthGrid(year, month).map((day, index) => {
          if (day === null) return <View key={`blank-${index}`} className="h-12 w-[14.28%]" />;
          const iso = isoDay(year, month, day);
          const entries = agenda.get(iso);
          const isBooked = Boolean(entries?.bookings.length);
          const isPending = !isBooked && Boolean(entries?.pending.length);
          const isSelected = iso === selected;
          const isBlocked = blocked.has(iso) && !isSelected;
          return (
            <View key={iso} className="h-12 w-[14.28%] p-0.5">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={describe(iso)}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(iso)}
                className={cn(
                  'flex-1 items-center justify-center gap-0.5 overflow-hidden rounded-xl active:opacity-70',
                  isSelected && 'bg-sidebar',
                  iso === today && !isSelected && 'border-2 border-foreground',
                )}
              >
                {isBlocked ? <Hatching /> : null}
                <Text
                  size="sm"
                  weight="bold"
                  tone={isBlocked ? 'muted' : 'default'}
                  className={cn(
                    isSelected && 'text-sidebar-foreground',
                    isBlocked && 'line-through',
                    iso < today && !isSelected && 'opacity-50',
                  )}
                >
                  {String(day)}
                </Text>
                <View
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    isBooked && (isSelected ? 'bg-sidebar-foreground' : 'bg-primary'),
                    isPending && 'bg-warning',
                  )}
                />
              </Pressable>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

/** Ce que veulent dire les points et les hachures (déjà dit en toutes lettres sur chaque jour). */
export function AgendaLegend() {
  const { t } = useTranslation();
  return (
    <View
      className="flex-row gap-4"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <LegendItem label={t('agenda.booked')} className="bg-primary" />
      <LegendItem label={t('agenda.pending')} className="bg-warning" />
      <LegendItem label={t('agenda.blocked')} className="border border-border" hatched />
    </View>
  );
}

function LegendItem({
  label,
  className,
  hatched = false,
}: {
  label: string;
  className: string;
  hatched?: boolean;
}) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className={cn('h-3 w-3 overflow-hidden rounded-full', className)}>
        {hatched ? <Hatching /> : null}
      </View>
      <Text size="xs" weight="semibold" tone="muted">
        {label}
      </Text>
    </View>
  );
}

/** Des traits en biais tous les 8 points, sur une surface plus grande qu'une case (elle coupe ce qui dépasse). */
const HATCHES = Array.from({ length: 20 }, (_, i) => `M0 ${(i + 1) * 8} L${(i + 1) * 8} 0`).join(
  ' ',
);

/** Les hachures d'un jour bloqué, en fond de sa case. */
function Hatching() {
  const colors = useThemeColors();
  return (
    <View testID="hatching" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={160} height={160}>
        <Path d={HATCHES} stroke={colors.border} strokeWidth={2.5} />
      </Svg>
    </View>
  );
}
