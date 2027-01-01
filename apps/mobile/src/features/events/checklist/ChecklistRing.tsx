import { ringGeometry } from '@afro/common';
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
import { useThemeColors } from '@/theme/useTheme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** L'anneau de progression de la checklist. Le texte autour dit la même chose : il est caché à VoiceOver. */
export function ChecklistRing({ percent, size }: { percent: number; size: number }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const stroke = Math.round(size / 8);

  // L'anneau se remplit en 0,8 s ; avec « Réduire les animations », Reanimated saute à la fin.
  const { center, radius, circumference, dashOffset } = ringGeometry(percent, size, stroke);
  const offset = useSharedValue(circumference);
  useEffect(() => {
    offset.value = withTiming(dashOffset, { duration: 800, easing: Easing.out(Easing.ease) });
  }, [dashOffset, offset]);
  const progressProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  const circle = { cx: center, cy: center, r: radius, fill: 'none', strokeWidth: stroke };

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size}>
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
        <Text weight="bold" className={size < 96 ? 'text-[16px]' : 'text-[20px] leading-6'}>
          {t('events.detail.percent', { value: percent })}
        </Text>
      </View>
    </View>
  );
}
