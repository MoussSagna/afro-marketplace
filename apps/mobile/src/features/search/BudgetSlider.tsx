import {
  BUDGET_RANGE_MAX,
  BUDGET_RANGE_STEP,
  budgetFromHandles,
  budgetHandles,
  formatPrice,
  isBarInRange,
  PRICE_HISTOGRAM_BARS,
  snapBudget,
  type ProviderSearchFilters,
} from '@afro/common';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, type GestureResponderEvent } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';

type Budget = Pick<ProviderSearchFilters, 'budgetMin' | 'budgetMax'>;

type BudgetSliderProps = Budget & {
  onChange(budget: Budget): void;
  /** Combien de prestataires par tranche de 250 € (20 barres), pour l'histogramme. */
  histogram?: number[];
};

const THUMB = 28;

/**
 * Le budget façon Airbnb : l'histogramme des prix « à partir de », et un curseur à DEUX poignées
 * (minimum et maximum) de 0 à 5 000 € et +, par pas de 50 €. En centimes.
 * Les barres dans la fourchette sont en terre, les autres grisées.
 * Au doigt : on attrape la poignée la plus proche. Au lecteur d'écran : deux réglages
 * (« Budget minimum », « Budget maximum ») qu'on augmente ou diminue (gestes haut / bas).
 */
export function BudgetSlider({ budgetMin, budgetMax, onChange, histogram }: BudgetSliderProps) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const [width, setWidth] = useState(0);
  /** La poignée qu'on fait glisser (celle la plus proche du doigt au toucher). */
  const dragging = useRef<'min' | 'max'>('max');
  const [min, max] = budgetHandles(budgetMin, budgetMax);

  const counts = histogram ?? Array.from({ length: PRICE_HISTOGRAM_BARS }, () => 0);
  const highest = Math.max(1, ...counts);
  const ratio = (amount: number) => amount / BUDGET_RANGE_MAX;
  const minLabel = formatPrice(min, locale);
  const maxLabel =
    max >= BUDGET_RANGE_MAX
      ? t('search.budgetAndMore', { price: formatPrice(BUDGET_RANGE_MAX, locale) })
      : formatPrice(max, locale);

  const set = (nextMin: number, nextMax: number) => onChange(budgetFromHandles(nextMin, nextMax));
  const setMin = (value: number) => set(Math.min(snapBudget(value), max - BUDGET_RANGE_STEP), max);
  const setMax = (value: number) => set(min, Math.max(snapBudget(value), min + BUDGET_RANGE_STEP));

  const amountAt = (event: GestureResponderEvent) =>
    (event.nativeEvent.locationX / width) * BUDGET_RANGE_MAX;
  const onGrant = (event: GestureResponderEvent) => {
    if (width <= 0) return;
    const amount = amountAt(event);
    dragging.current = Math.abs(amount - min) < Math.abs(amount - max) ? 'min' : 'max';
    onMove(event);
  };
  const onMove = (event: GestureResponderEvent) => {
    if (width <= 0) return;
    if (dragging.current === 'min') setMin(amountAt(event));
    else setMax(amountAt(event));
  };

  const thumb = (
    which: 'min' | 'max',
    amount: number,
    label: string,
    setValue: (value: number) => void,
  ) => (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t(which === 'min' ? 'search.budgetMin' : 'search.budgetMax')}
      accessibilityValue={{ text: label }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) =>
        setValue(
          amount + (event.nativeEvent.actionName === 'increment' ? 1 : -1) * BUDGET_RANGE_STEP,
        )
      }
      testID={`budget-${which}`}
      pointerEvents="none"
      className="absolute h-7 w-7 rounded-full border border-input bg-card"
      style={{
        left: Math.max(0, ratio(amount) * width - THUMB / 2),
        boxShadow: '0 2px 6px rgba(43, 26, 18, 0.25)',
      }}
    />
  );

  return (
    <View className="mt-1">
      <View
        className="h-14 flex-row items-end gap-[3px] px-2.5"
        importantForAccessibility="no-hide-descendants"
        testID="price-histogram"
      >
        {counts.map((count, index) => (
          <View
            key={index}
            className={cn(
              'flex-1 rounded-t-sm',
              isBarInRange(index, min, max) ? 'bg-primary' : 'bg-input',
            )}
            style={{ height: count ? 6 + (50 * count) / highest : 2 }}
          />
        ))}
      </View>
      <View
        className="mx-2.5 h-10 justify-center"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={onGrant}
        onResponderMove={onMove}
        testID="budget-slider"
      >
        <View className="h-1 rounded-full bg-input" pointerEvents="none">
          <View
            className="absolute h-1 rounded-full bg-primary"
            style={{
              left: `${ratio(min) * 100}%`,
              width: `${(ratio(max) - ratio(min)) * 100}%`,
            }}
          />
        </View>
        {thumb('min', min, minLabel, setMin)}
        {thumb('max', max, maxLabel, setMax)}
      </View>
      <View className="mt-2 flex-row gap-3">
        <View className="flex-1 rounded-xl border border-input px-3.5 py-2">
          <Text size="caption" tone="muted">
            {t('search.minimum')}
          </Text>
          <Text size="sm" weight="semibold">
            {minLabel}
          </Text>
        </View>
        <View className="flex-1 rounded-xl border border-input px-3.5 py-2">
          <Text size="caption" tone="muted">
            {t('search.maximum')}
          </Text>
          <Text size="sm" weight="semibold">
            {maxLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}
