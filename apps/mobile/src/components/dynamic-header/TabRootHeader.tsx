import { BlurView } from 'expo-blur';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { Text } from '@/components/ui';
import { useColorSchemeName } from '@/theme/useTheme';
import { HEADER_BAR_HEIGHT } from './useDynamicHeader';

/** Presque opaque : la barre passe sur du texte et des cartes, pas sur une photo (`DynamicHeader`). */
const VEIL = {
  light: { color: 'rgba(253, 247, 240, 0.94)', edge: 'rgba(43, 26, 18, 0.08)' },
  dark: { color: 'rgba(38, 25, 18, 0.94)', edge: 'rgba(235, 217, 198, 0.12)' },
} as const;

/** À partir de là, la barre se lit : ses boutons répondent. */
const REVEALED = 0.5;

type TabRootHeaderProps = {
  progress: SharedValue<number>;
  scrollY: SharedValue<number>;
  title: string;
  /** À droite (le « + » de « Mes événements »). */
  actions?: ReactNode;
  /** Faux : barre cachée (Messages en mode sélection, qui a son propre en-tête). */
  enabled?: boolean;
};

/**
 * La barre fine d'un écran d'onglet : le titre au centre, sans Retour (la barre d'onglets sert à naviguer).
 * À poser après la liste, avec les `barProps` de `useTabRootHeader`, et seulement quand la liste est affichée.
 */
export function TabRootHeader({
  progress,
  scrollY,
  title,
  actions,
  enabled = true,
}: TabRootHeaderProps) {
  const { top } = useSafeAreaInsets();
  const scheme = useColorSchemeName();
  const [revealed, setRevealed] = useState(false);
  const usable = enabled && revealed;

  // Une nouvelle liste (après un chargement, un état vide) s'ouvre toujours en haut.
  useEffect(() => {
    scrollY.set(0);
  }, [scrollY]);

  useAnimatedReaction(
    () => progress.value >= REVEALED,
    (now, before) => {
      if (now !== before) scheduleOnRN(setRevealed, now);
    },
  );
  const style = useAnimatedStyle(() => ({ opacity: enabled ? progress.value : 0 }), [enabled]);

  return (
    <Animated.View
      // Invisible : ni toucher, ni lecteur d'écran vers ses boutons.
      pointerEvents={usable ? 'box-none' : 'none'}
      accessibilityElementsHidden={!usable}
      importantForAccessibility={usable ? 'auto' : 'no-hide-descendants'}
      style={[styles.root, { height: top + HEADER_BAR_HEIGHT, paddingTop: top }, style]}
      testID="tab-root-header"
    >
      <BlurView intensity={40} tint={scheme} style={StyleSheet.absoluteFill} />
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.veil,
          { backgroundColor: VEIL[scheme].color, borderBottomColor: VEIL[scheme].edge },
        ]}
      />
      {/* Doublon visuel du grand titre : caché aux lecteurs d'écran. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.title}
      >
        <Text weight="bold" numberOfLines={1}>
          {title}
        </Text>
      </View>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, justifyContent: 'center' },
  veil: { borderBottomWidth: StyleSheet.hairlineWidth },
  title: { alignItems: 'center', paddingHorizontal: 72 },
  actions: { position: 'absolute', right: 20, bottom: (HEADER_BAR_HEIGHT - 44) / 2 },
});
