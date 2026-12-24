import { BlurView } from 'expo-blur';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { useColorSchemeName } from '@/theme/useTheme';
import { HEADER_BAR_HEIGHT, type DynamicHeaderState } from './useDynamicHeader';

const INK = '#2B1A12';
/** Taille des deux ronds (et de leur zone tactile, agrandie par hitSlop). */
const BUTTON_SIZE = 44;
/** Le titre monte de quelques points en apparaissant : il « remonte » dans la barre. */
const TITLE_RISE = 8;
/**
 * Le voile arrive avant le titre (validation, cycle 2) : complet à 40 % de la progression,
 * alors que le titre ne commence qu'à 25 %. Le nom ne se pose jamais sur un fond encore transparent.
 */
const VEIL_RANGE = [0, 0.4];
const TITLE_RANGE = [0.25, 1];

/** Le voile du header : léger, pour garder la photo visible tout en rendant le titre lisible. */
const VEIL = {
  light: { tint: 'light', color: 'rgba(253, 247, 240, 0.62)', edge: 'rgba(43, 26, 18, 0.08)' },
  dark: { tint: 'dark', color: 'rgba(38, 25, 18, 0.62)', edge: 'rgba(235, 217, 198, 0.12)' },
} as const;

/** Le fond des ronds posés sur la photo : crème, ou brun translucide. */
const BUTTON_COLORS = {
  light: 'rgba(253, 247, 240, 0.92)',
  dark: 'rgba(43, 26, 18, 0.45)',
} as const;

type HeaderButtonProps = {
  label: string;
  onPress(): void;
  tone?: keyof typeof BUTTON_COLORS;
  /** Pour un bouton à deux états (le cœur) : annoncé par les lecteurs d'écran. */
  selected?: boolean;
  children: ReactNode;
};

/** Un bouton rond du header, posé sur la photo (Retour, Favori, Modifier, Supprimer…). */
export function HeaderButton({
  label,
  onPress,
  tone = 'light',
  selected,
  children,
}: HeaderButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={6}
      onPress={onPress}
      className="items-center justify-center rounded-full active:opacity-70"
      style={[styles.button, { backgroundColor: BUTTON_COLORS[tone] }]}
    >
      {children}
    </Pressable>
  );
}

type DynamicHeaderProps = DynamicHeaderState & {
  /** Le nom affiché au centre quand le titre principal est sorti de l'écran (une ligne, « … » si trop long). */
  title: string;
  onBack(): void;
  /** Au centre tant que la photo est là (« Aperçu · vue client ») ; laisse la place au nom en défilant. */
  badge?: ReactNode;
  /** Les boutons de droite (des `HeaderButton`). */
  actions?: ReactNode;
};

/**
 * Le header en surimpression des pages à grande photo (fiche prestataire, événement).
 * - En haut de page : les ronds posés sur la photo, sans titre ni fond.
 * - En défilant : le nom fond et remonte doucement au centre, sur un voile translucide (flou sur iPhone).
 * - Les boutons ne bougent jamais.
 * La progression vient de `useDynamicHeader` (aucun re-render pendant le scroll).
 */
export function DynamicHeader({
  title,
  progress,
  safeAreaTop,
  onBack,
  badge,
  actions,
}: DynamicHeaderProps) {
  const { t } = useTranslation();
  const veil = VEIL[useColorSchemeName()];

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, VEIL_RANGE, [0, 1], Extrapolation.CLAMP),
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, TITLE_RANGE, [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.value, [0, 1], [TITLE_RISE, 0]) }],
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, VEIL_RANGE, [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <View
      pointerEvents="box-none"
      style={[styles.root, { height: safeAreaTop + HEADER_BAR_HEIGHT }]}
      testID="dynamic-header"
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, backgroundStyle]}
        testID="dynamic-header-background"
      >
        <BlurView intensity={40} tint={veil.tint} style={StyleSheet.absoluteFill} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.veil,
            { backgroundColor: veil.color, borderBottomColor: veil.edge },
          ]}
        />
      </Animated.View>

      <View pointerEvents="box-none" style={[styles.bar, { marginTop: safeAreaTop }]}>
        {badge ? (
          <Animated.View pointerEvents="none" style={[styles.badge, badgeStyle]}>
            {badge}
          </Animated.View>
        ) : null}
        <HeaderButton label={t('common.back')} onPress={onBack}>
          <ChevronLeft size={22} color={INK} />
        </HeaderButton>

        {/* Doublon visuel du titre principal : caché aux lecteurs d'écran (le vrai titre est dans la page). */}
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.title, titleStyle]}
          testID="dynamic-header-title"
        >
          <Text weight="bold" numberOfLines={1} ellipsizeMode="tail">
            {title}
          </Text>
        </Animated.View>

        {actions}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0 },
  veil: { borderBottomWidth: StyleSheet.hairlineWidth },
  bar: {
    height: HEADER_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  // Ombre douce + liseré : le rond clair reste visible sur le voile crème (validation, cycle 1).
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(43, 26, 18, 0.12)',
    boxShadow: '0 2px 8px rgba(43, 26, 18, 0.18)',
  },
  title: { flex: 1, alignItems: 'center' },
  badge: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
