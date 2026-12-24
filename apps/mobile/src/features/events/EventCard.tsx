import {
  cardBudget,
  eventPeriod,
  formatPrice,
  type CardBudget,
  type EventSummary,
} from '@afro/common';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { CalendarDays, EllipsisVertical, MapPin, Plus, Users } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { eventDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { EventPeriodBadge } from './EventBadges';
import { EVENT_TYPE_PHOTOS } from './eventDisplay';
import { useWhen } from './useWhen';

function Meta({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      {icon}
      <Text size="xs" className="shrink">
        {children}
      </Text>
    </View>
  );
}

/** Le budget d'une carte, en mots : lu par VoiceOver et affiché au-dessus de la barre. */
function useBudgetText() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  return (budget: CardBudget) => {
    if (budget.kind === 'final')
      return {
        amount: t('events.cardBudgetFinal', { committed: formatPrice(budget.committed, locale) }),
      };
    if (budget.kind !== 'bar') return null;
    const percent = t('events.detail.percent', { value: budget.percent });
    return {
      amount: t('events.cardBudget', {
        committed: formatPrice(budget.committed, locale),
        total: formatPrice(budget.total, locale),
      }),
      share: budget.tone === 'over' ? t('events.cardBudgetOver', { percent }) : percent,
    };
  };
}

/**
 * Une carte de « Mes événements » (comme sur le site) : photo du type, période, nom, date et jours restants,
 * ville, invités, et le budget. La carte ouvre le détail ; « ⋮ » et « Ajouter un budget » sont posés à côté
 * du lien (un bouton dans un lien serait invisible pour VoiceOver).
 */
export function EventCard({
  summary,
  today,
  onOptions,
}: {
  summary: EventSummary;
  /** Aujourd'hui (ISO), pour la période. */
  today: string;
  onOptions(): void;
}) {
  const { event } = summary;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const when = useWhen();
  const period = eventPeriod(event.date, today);
  const budget = cardBudget(summary, today);
  const budgetText = useBudgetText()(budget);
  const iconProps = { size: 14, color: colors.primary };
  const day = `${eventDay(event.date, locale)} · ${when(event.date)}`;
  const guests = t('events.guests', { count: event.guestCount });
  return (
    <Card testID={`event-card-${event.id}`}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={[
          event.name,
          t(`events.periods.${period}`),
          day,
          event.city,
          guests,
          budgetText?.amount,
          budgetText?.share,
        ]
          .filter(Boolean)
          .join(', ')}
        onPress={() =>
          router.push({ pathname: '/evenements/[eventId]', params: { eventId: event.id } })
        }
        className="flex-row gap-3.5 p-3 active:opacity-80"
      >
        <Image
          source={EVENT_TYPE_PHOTOS[event.type]}
          contentFit="cover"
          style={{ width: 92, height: 112, borderRadius: 14, opacity: period === 'past' ? 0.6 : 1 }}
          accessibilityIgnoresInvertColors
        />
        <View className="flex-1 gap-1.5">
          <EventPeriodBadge period={period} />
          <Text weight="bold" numberOfLines={2}>
            {event.name}
          </Text>
          <Meta icon={<CalendarDays {...iconProps} />}>{day}</Meta>
          <View className="flex-row flex-wrap gap-x-3 gap-y-1">
            <Meta icon={<MapPin {...iconProps} />}>{event.city}</Meta>
            <Meta icon={<Users {...iconProps} />}>{guests}</Meta>
          </View>
          {budgetText ? (
            <View className="mt-1 gap-1.5">
              <View className="flex-row flex-wrap items-baseline justify-between gap-x-2">
                <Text size="xs" weight="semibold">
                  {budgetText.amount}
                </Text>
                {budgetText.share ? (
                  <Text
                    size="xs"
                    weight="bold"
                    tone={
                      budget.kind === 'bar' && budget.tone === 'over' ? 'destructive' : 'default'
                    }
                  >
                    {budgetText.share}
                  </Text>
                ) : null}
              </View>
              {budget.kind === 'bar' ? <BudgetBar {...budget} /> : null}
            </View>
          ) : null}
        </View>
      </Pressable>

      {budget.kind === 'add' ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${t('events.detail.addBudget')}, ${event.name}`}
          onPress={() =>
            router.push({
              pathname: '/evenements/[eventId]/modifier',
              params: { eventId: event.id, etape: '4' },
            })
          }
          className="-mt-2 ml-[118px] min-h-touch flex-row items-center gap-1 self-start pr-3 active:opacity-70"
        >
          <Plus size={16} color={colors.primary} />
          <Text size="sm" weight="bold" tone="primary">
            {t('events.detail.addBudget')}
          </Text>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('events.optionsLabel', { name: event.name })}
        onPress={onOptions}
        className="absolute right-1 top-1 h-11 w-11 items-center justify-center rounded-full active:bg-muted"
      >
        <EllipsisVertical size={20} color={colors.foreground} />
      </Pressable>
    </Card>
  );
}

const BAR_CLASSES = { progress: 'bg-cta', full: 'bg-success', over: 'bg-destructive' } as const;

/** La part engagée du budget (100 % au plus : le dépassement est écrit et en rouge). */
function BudgetBar({ percent, tone }: Extract<CardBudget, { kind: 'bar' }>) {
  return (
    <View className="h-2 overflow-hidden rounded-full bg-warning-muted">
      <View
        className={cn('h-full rounded-full', BAR_CLASSES[tone])}
        style={{ width: `${Math.min(percent, 100)}%` }}
      />
    </View>
  );
}
