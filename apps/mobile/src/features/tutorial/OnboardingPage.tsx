import { Image } from 'expo-image';
import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { Heading, Text } from '@/components/ui';
import { palettes } from '@/theme/palette';
import type { OnboardingImage } from './onboardingImages';

/** De combien la photo se décale quand sa page sort de l'écran : elle dépasse d'autant de chaque côté. */
const PARALLAX = 40;
const INK = palettes.light.foreground;

export interface OnboardingPageContent {
  image: OnboardingImage;
  Card: ComponentType;
  title: string;
  text: string;
}

/**
 * Une page de l'onboarding : la photo, un morceau d'app posé dessus, puis le texte. Pendant le glissement
 * (`scrollX`), la photo avance moins vite que la page, et le reste arrive en fondu.
 */
export function OnboardingPage({
  page: { image, Card, title, text },
  index,
  width,
  scrollX,
  current,
  still,
}: {
  page: OnboardingPageContent;
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  /** Vrai pour la page affichée : les autres sont ignorées par VoiceOver et TalkBack. */
  current: boolean;
  /** « Réduire les animations » : ni décalage, ni fondu. */
  still: boolean;
}) {
  const around = [(index - 1) * width, index * width, (index + 1) * width];
  const photoStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: still
          ? 0
          : interpolate(scrollX.value, around, [-PARALLAX, 0, PARALLAX], Extrapolation.CLAMP),
      },
    ],
  }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: still ? 1 : interpolate(scrollX.value, around, [0, 1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: still
          ? 0
          : interpolate(scrollX.value, around, [24, 0, 24], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <View
      style={{ width }}
      className="overflow-hidden"
      accessibilityElementsHidden={!current}
      importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}
      testID={`onboarding-page-${index + 1}`}
    >
      {/* La photo prend la place que le texte laisse : moins haute sur un petit téléphone ou en gros texte. */}
      <View
        className="min-h-[180px] flex-1 justify-end"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.View
          style={[
            { position: 'absolute', top: 0, bottom: 0, left: -PARALLAX, right: -PARALLAX },
            photoStyle,
          ]}
        >
          <Image
            source={image.source}
            contentFit="cover"
            contentPosition={image.position}
            style={{ flex: 1 }}
          />
        </Animated.View>
        {/* Sombre en haut (logo, « Passer ») et en bas (la photo se fond dans la page). */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              experimental_backgroundImage: `linear-gradient(180deg, rgba(43,26,18,0.6) 0%, rgba(43,26,18,0) 26%, rgba(43,26,18,0) 46%, ${INK} 100%)`,
            },
          ]}
        />
        <Animated.View style={contentStyle} className="w-full max-w-[420px] self-center px-6">
          <Card />
        </Animated.View>
      </View>
      <Animated.View style={contentStyle} className="min-h-[172px] gap-2.5 px-6 pt-6">
        <Heading className="text-white">{title}</Heading>
        <Text className="text-secondary">{text}</Text>
      </Animated.View>
    </View>
  );
}
