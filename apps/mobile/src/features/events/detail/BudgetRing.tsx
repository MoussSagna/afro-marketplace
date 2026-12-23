import { formatPrice, ringGeometry } from '@afro/common';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Circle, Svg } from 'react-native-svg';
import { Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { useThemeColors } from '@/theme/useTheme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const SIZE = 128;
const STROKE = 13;

/**
 * La jauge du budget, un anneau (comme `BudgetRing` du site) : la part engagée, en rouge si le budget est
 * dépassé. Elle se remplit en 0,8 s ; avec « Réduire les animations », Reanimated saute à la fin.
 */
export function BudgetRing({
  percent,
  overBudget,
  committed,
  total,
}: {
  /** La part engagée (peut dépasser 100) ; `null` sans budget total. */
  percent: number | null;
  overBudget: boolean;
  /** Montants en centimes, pour la phrase lue par les lecteurs d'écran. */
  committed: number;
  total: number | null;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, SIZE, STROKE);
  const offset = useSharedValue(circumference);
  useEffect(() => {
    offset.value = withTiming(dashOffset, { duration: 800, easing: Easing.out(Easing.ease) });
  }, [dashOffset, offset]);
  const progressProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));

  const percentText = percent === null ? '—' : t('events.detail.percent', { value: percent });
  const committedText = formatPrice(committed, locale);
  const label =
    total === null
      ? t('events.detail.ringNone', { committed: committedText })
      : t(overBudget ? 'events.detail.ringOver' : 'events.detail.ringLabel', {
          percent: percentText,
          committed: committedText,
          total: formatPrice(total, locale),
        });
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth: STROKE };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: SIZE, height: SIZE }}
    >
      <Svg width={SIZE} height={SIZE}>
        <Circle {...circle} stroke={colors.muted} />
        {/* Rien d'engagé : pas de trait du tout (son bout arrondi laisserait un point en haut). */}
        {percent ? (
          <AnimatedCircle
            {...circle}
            stroke={overBudget ? colors.destructive : colors.primary}
            strokeLinecap="round"
            strokeDasharray={circumference}
            transform={`rotate(-90 ${center} ${center})`}
            animatedProps={progressProps}
          />
        ) : null}
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text
          weight="bold"
          tone={overBudget ? 'destructive' : 'default'}
          className="text-[24px] leading-7"
        >
          {percentText}
        </Text>
        {percent === null ? null : (
          <Text size="xs" tone="muted">
            {t('events.detail.ringCaption')}
          </Text>
        )}
      </View>
    </View>
  );
}
