import {
  formatPrice,
  type EventSummary,
  type PlannedEvent,
  type RequestAdjustment,
} from '@afro/common';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  CalendarDays,
  CircleCheck,
  CircleSlash,
  Lock,
  MapPin,
  SlidersHorizontal,
  TriangleAlert,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Button, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { eventDay, longDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { CREAM, EventBackdrop } from '../events/detail/EventBackdrop';
import { EVENT_TYPE_ICONS, EVENT_TYPE_PHOTOS } from '../events/eventDisplay';
import { requestHref } from '../requests/requestHref';
import { budgetText } from './quoteSummary';
import { NO_EVENT } from './useQuoteEvent';

/**
 * Le résumé de l'événement choisi (repris du bandeau de « Mon événement ») : rien à ressaisir. Dessous : la
 * disponibilité du prestataire ce jour-là, et le rappel que seule la fourchette de budget part.
 */
export function EventSummaryCard({
  event,
  providerName,
  taken,
  pendingRequest,
  adjustment,
  onAdjust,
}: {
  event: PlannedEvent;
  providerName: string;
  /** Le prestataire est pris ce jour-là ; `undefined` : pas (encore) connu. */
  taken?: boolean;
  /** La demande déjà en cours pour cet événement. */
  pendingRequest?: { id?: string };
  /** Invités et budget changés pour cette demande seulement (« Ajuster pour ce prestataire »). */
  adjustment: RequestAdjustment;
  onAdjust(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const TypeIcon = EVENT_TYPE_ICONS[event.type];
  const range = event.budget && event.budget !== 'undecided' ? event.budget : null;
  const changes = [
    adjustment.guestCount === undefined
      ? undefined
      : t('events.guests', { count: adjustment.guestCount }),
    budgetText(adjustment.budgetMin, adjustment.budgetMax),
  ].filter(Boolean);
  const budgetAdjusted = adjustment.budgetMin !== undefined || adjustment.budgetMax !== undefined;
  const day = { name: providerName, date: longDay(event.date, locale) };
  return (
    <View className="gap-3">
      <View className="gap-2 overflow-hidden rounded-2xl p-4" testID="event-summary">
        <EventBackdrop />
        <Fact icon={TypeIcon}>{t(`events.types.${event.type}`)}</Fact>
        <Text weight="bold" className="text-[20px] leading-6" style={styles.cream}>
          {event.name}
        </Text>
        <Fact icon={CalendarDays}>{eventDay(event.date, locale)}</Fact>
        <Fact icon={MapPin}>{`${event.city} (${event.postalCode})`}</Fact>
        <Fact icon={Users}>{t('events.detail.plannedGuests', { count: event.guestCount })}</Fact>
        {range ? (
          <Fact icon={Wallet}>
            {t('quote.eventBudget', { range: t(`events.budgets.${range}`) })}
          </Fact>
        ) : null}
      </View>

      {pendingRequest ? (
        <Notice tone="warning" icon={TriangleAlert}>
          <Text size="sm" weight="semibold" className="text-warning">
            {t('quote.alreadyRequested', { name: providerName })}
          </Text>
          {pendingRequest.id ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(requestHref(pendingRequest.id!))}
              hitSlop={10}
              className="mt-1 self-start active:opacity-70"
            >
              <Text size="sm" weight="bold" className="text-warning underline">
                {t('events.detail.viewRequest')}
              </Text>
            </Pressable>
          ) : null}
        </Notice>
      ) : taken === undefined ? null : (
        <Notice tone={taken ? 'warning' : 'success'} icon={taken ? TriangleAlert : CircleCheck}>
          <Text size="sm" weight="semibold" className={taken ? 'text-warning' : 'text-success'}>
            {t(taken ? 'quote.notAvailable' : 'quote.available', day)}
          </Text>
        </Notice>
      )}

      {range && !budgetAdjusted ? (
        <View className="flex-row items-center gap-2">
          <Lock size={15} color={colors['muted-foreground']} />
          <Text size="xs" tone="muted" className="flex-1">
            {event.budgetAmount === null
              ? t('quote.rangeSeen')
              : t('quote.rangeSeenNotAmount', { amount: formatPrice(event.budgetAmount, locale) })}
          </Text>
        </View>
      ) : null}
      {changes.length ? (
        <View className="rounded-xl bg-muted px-3.5 py-2.5" testID="request-adjustment">
          <Text size="sm" weight="semibold">
            {t('quote.adjusted', { changes: changes.join(' · ') })}
          </Text>
        </View>
      ) : null}
      <Text size="xs" tone="muted">
        {t(changes.length ? 'quote.adjustedRest' : 'quote.fromEvent')}
      </Text>
      {pendingRequest ? null : (
        <Button
          variant="outline"
          size="md"
          onPress={onAdjust}
          icon={<SlidersHorizontal size={17} color={colors.primary} />}
        >
          {t('quote.adjust')}
        </Button>
      )}
    </View>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Icon size={15} color={CREAM} />
      <Text size="sm" weight="semibold" className="flex-1" style={styles.cream}>
        {children}
      </Text>
    </View>
  );
}

/** Un message sous le résumé : icône, texte et couleur (jamais la couleur seule). */
function Notice({
  tone,
  icon: Icon,
  children,
}: {
  tone: 'warning' | 'success';
  icon: LucideIcon;
  children: ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <View
      className={cn(
        'flex-row items-start gap-2.5 rounded-xl px-3.5 py-2.5',
        tone === 'warning' ? 'bg-warning-muted' : 'bg-success-muted',
      )}
    >
      <Icon size={18} color={colors[tone]} />
      <View className="flex-1">{children}</View>
    </View>
  );
}

/**
 * Sans événement dans l'adresse : choisir l'un de ses événements à venir, ou « Sans événement ».
 * Pastilles : prestataire pas libre ce jour-là, ou déjà dans l'événement.
 */
export function EventPicker({
  events,
  value,
  onChange,
  providerId,
  takenDates,
}: {
  events: EventSummary[];
  value: string;
  onChange(value: string): void;
  providerId: string;
  takenDates: ReadonlySet<string>;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('quote.whichEvent')}
      className="gap-2.5"
    >
      {events.map(({ event, providerIds }) => (
        <Choice
          key={event.id}
          checked={value === event.id}
          onSelect={() => onChange(event.id)}
          media={
            <Image
              source={EVENT_TYPE_PHOTOS[event.type]}
              contentFit="cover"
              style={styles.photo}
              accessibilityIgnoresInvertColors
            />
          }
          title={event.name}
          subtitle={[
            eventDay(event.date, locale),
            event.city,
            t('events.guests', { count: event.guestCount }),
          ].join(' · ')}
          badge={
            takenDates.has(event.date)
              ? { tone: 'warning', text: t('quote.takenBadge') }
              : providerIds.includes(providerId)
                ? { tone: 'muted', text: t('quote.inEventBadge') }
                : undefined
          }
        />
      ))}
      <Choice
        checked={value === NO_EVENT}
        onSelect={() => onChange(NO_EVENT)}
        media={
          <View className="items-center justify-center bg-muted" style={styles.photo}>
            <CircleSlash size={20} color={colors['muted-foreground']} />
          </View>
        }
        title={t('quote.noEvent')}
        subtitle={t('quote.noEventHint')}
      />
    </View>
  );
}

function Choice({
  checked,
  onSelect,
  media,
  title,
  subtitle,
  badge,
}: {
  checked: boolean;
  onSelect(): void;
  media: ReactNode;
  title: string;
  subtitle: string;
  badge?: { tone: 'warning' | 'muted'; text: string };
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked }}
      accessibilityLabel={[title, subtitle, badge?.text].filter(Boolean).join(', ')}
      onPress={onSelect}
      className={cn(
        'flex-row items-center gap-3 rounded-2xl border px-3 py-2.5 active:opacity-80',
        checked ? 'border-primary bg-secondary' : 'border-border bg-card',
      )}
    >
      <View
        className={cn('rounded-full', checked ? 'border-primary' : 'border-input')}
        style={{ width: 22, height: 22, borderWidth: checked ? 7 : 2 }}
      />
      {media}
      <View className="flex-1 gap-0.5">
        <Text weight="bold" numberOfLines={1}>
          {title}
        </Text>
        <Text size="xs" tone="muted">
          {subtitle}
        </Text>
        {badge ? <Badge variant={badge.tone}>{badge.text}</Badge> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cream: { color: CREAM },
  photo: { width: 48, height: 48, borderRadius: 12 },
});
