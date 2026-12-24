import { Heart } from 'lucide-react-native';
import Animated from 'react-native-reanimated';
import { useThemeColors } from '@/theme/useTheme';
import type { useHeartBeat } from './useHeartBeat';

/** Le cœur des favoris : contour blanc, plein en couleur Wenzee quand il est actif. */
export function FavoriteHeart({
  active,
  size,
  emptyFill,
  style,
}: {
  active: boolean;
  size: number;
  /** Le fond du cœur pas encore actif. */
  emptyFill: string;
  /** Celui de `useHeartBeat`. */
  style: ReturnType<typeof useHeartBeat>['style'];
}) {
  const colors = useThemeColors();
  return (
    <Animated.View style={style}>
      <Heart size={size} strokeWidth={2} color="#fff" fill={active ? colors.primary : emptyFill} />
    </Animated.View>
  );
}
