import { ringGeometry, type EventChecklistSummary } from '@afro/common';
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
import { Card, Text } from '@/components/ui';
import { useThemeColors } from '@/theme/useTheme';
import { useChecklistText } from './useChecklistText';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const SIZE = 104;
const STROKE = 13;

/** « 8 sur 22 faites » : l'anneau de progression et ce qui presse. */
export function ChecklistProgress({ summary }: { summary: EventChecklistSummary }) {
  const { done, total, percent } = summary;
  const { t } = useTranslation();
  const { urgencyLabel } = useChecklistText();
  const colors = useThemeColors();
  const percentText = t('events.detail.percent', { value: percent });
  const doneText = t('events.checklist.doneOf', { done: done.length, count: total });
  const urgency = urgencyLabel(summary);

  // L'anneau se remplit en 0,8 s ; avec « Réduire les animations », Reanimated saute à la fin.
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, SIZE, STROKE);
  const offset = useSharedValue(circumference);
  useEffect(() => {
    offset.value = withTiming(dashOffset, { duration: 800, easing: Easing.out(Easing.ease) });
  }, [dashOffset, offset]);
  const progressProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth: STROKE };

  return (
    <Card
      accessible
      accessibilityLabel={`${t('events.checklist.progress')} : ${percentText}, ${doneText}, ${urgency}`}
      className="flex-row items-center gap-4 p-4"
      testID="checklist-progress"
    >
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE}>
          <Circle {...circle} stroke={colors.muted} />
          {/* Rien de fait : pas de trait du tout (son bout arrondi laisserait un point en haut). */}
          {percent > 0 ? (
            <AnimatedCircle
              {...circle}
              stroke={colors.success}
              strokeLinecap="round"
              strokeDasharray={circumference}
              transform={`rotate(-90 ${center} ${center})`}
              animatedProps={progressProps}
            />
          ) : null}
        </Svg>
        <View className="absolute inset-0 items-center justify-center">
          <Text weight="bold" className="text-[20px] leading-6">
            {percentText}
          </Text>
        </View>
      </View>
      <View className="flex-1 gap-0.5">
        <Text weight="bold" className="text-h2">
          {doneText}
        </Text>
        <Text size="sm" tone="muted">
          {urgency}
        </Text>
      </View>
    </Card>
  );
}
