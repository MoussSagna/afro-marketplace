import { providerPerformance, ringGeometry, type QuoteRequestSummary } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Circle, Svg } from 'react-native-svg';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { DashboardSection } from './DashboardSection';

const SIZE = 112;
const STROKE = 12;

/** « Tes performances » sur 30 jours : l'anneau du taux de réponse, puis reçues, devis et réservations. */
export function Performance({
  requests,
  now,
  responseTimeHours,
}: {
  requests: QuoteRequestSummary[];
  now: Date;
  responseTimeHours?: number;
}) {
  const { t } = useTranslation();
  const perf = providerPerformance(
    requests.map((s) => s.request),
    now,
  );
  const rows: [dot: string, text: string][] = [
    ['bg-success', t('pro.received', { count: perf.received })],
    ['bg-ochre', t('pro.quoted', { count: perf.quoted })],
    ['bg-accent', t('pro.booked', { count: perf.booked })],
  ];
  if (responseTimeHours !== undefined)
    rows.push(['bg-clay', t('pro.responseTime', { hours: responseTimeHours })]);

  return (
    <DashboardSection title={t('pro.performance')} badge={t('pro.last30Days')}>
      <View className="flex-row items-center gap-4">
        <ResponseRing rate={perf.responseRate} />
        <View className="min-w-0 flex-1">
          {rows.map(([dot, text], index) => (
            <View
              key={dot}
              className={cn(
                'flex-row items-center gap-2.5 py-2',
                index > 0 && 'border-t border-border',
              )}
            >
              <View className={cn('h-2.5 w-2.5 rounded-full', dot)} />
              <Text size="sm" className="shrink">
                {text}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </DashboardSection>
  );
}

function ResponseRing({ rate }: { rate: number | null }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { center, radius, circumference, dashOffset } = ringGeometry(rate, SIZE, STROKE);
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth: STROKE };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        rate === null ? t('pro.responseRateNone') : t('pro.responseRateLabel', { percent: rate })
      }
      style={{ width: SIZE, height: SIZE }}
    >
      <Svg width={SIZE} height={SIZE}>
        <Circle {...circle} stroke={colors.muted} />
        {rate ? (
          <Circle
            {...circle}
            stroke={colors.ochre}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
          />
        ) : null}
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text weight="bold" className="text-[22px] leading-7">
          {rate === null ? '–' : t('pro.percent', { percent: rate })}
        </Text>
        <Text size="caption" tone="muted" className="max-w-[72px] text-center">
          {t('pro.responseRate')}
        </Text>
      </View>
    </View>
  );
}
