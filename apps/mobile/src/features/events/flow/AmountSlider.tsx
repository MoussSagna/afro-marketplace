import { BUDGET_SLIDER, formatPrice } from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, type GestureResponderEvent } from 'react-native';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';

const THUMB = 28;
const { min, max, step } = BUDGET_SLIDER;

/** Une valeur du curseur : au pas de 500 €, entre 500 € et 30 000 €. */
const snap = (euros: number) =>
  Math.min(max, Math.max(min, min + Math.round((euros - min) / step) * step));

/**
 * Le curseur du budget d'un événement (une seule poignée, en euros), même geste que `BudgetSlider` de
 * la recherche. Au lecteur d'écran : un réglage qu'on augmente ou diminue (gestes haut / bas).
 */
export function AmountSlider({
  value,
  onChange,
}: {
  value: number;
  onChange(euros: number): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const [width, setWidth] = useState(0);
  const euros = Math.min(max, Math.max(min, value));
  const ratio = (euros - min) / (max - min);
  const price = (amount: number) => formatPrice(amount * 100, locale);

  const onMove = (event: GestureResponderEvent) => {
    if (width > 0) onChange(snap(min + (event.nativeEvent.locationX / width) * (max - min)));
  };

  return (
    <View>
      <View
        className="mx-3 h-11 justify-center"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Le défilement de l'écran ne reprend pas la main pendant qu'on fait glisser la poignée.
        onResponderTerminationRequest={() => false}
        onResponderGrant={onMove}
        onResponderMove={onMove}
        testID="event-budget-slider"
      >
        <View className="h-1.5 overflow-hidden rounded-full bg-input" pointerEvents="none">
          <View className="h-full bg-primary" style={{ width: `${ratio * 100}%` }} />
        </View>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={t('events.form.budgetTotal')}
          accessibilityValue={{ text: price(euros) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) =>
            onChange(snap(euros + (event.nativeEvent.actionName === 'increment' ? step : -step)))
          }
          pointerEvents="none"
          className="absolute h-7 w-7 rounded-full border-2 border-card bg-primary"
          style={{
            left: ratio * width - THUMB / 2,
            boxShadow: '0 2px 6px rgba(43, 26, 18, 0.25)',
          }}
        />
      </View>
      <View className="flex-row justify-between">
        <Text size="xs" weight="bold" tone="muted">
          {price(min)}
        </Text>
        <Text size="xs" weight="bold" tone="muted">
          {t('events.form.budgetAndMore', { price: price(max) })}
        </Text>
      </View>
    </View>
  );
}
