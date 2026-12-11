import {
  badgeLabel,
  TAB_BAR_ANIMATION,
  TAB_BAR_BADGE,
  TAB_BAR_BLUR_INTENSITY,
  TAB_BAR_GLASS,
  TAB_BAR_SIZE,
  TAB_BAR_SPACE as SHARED_TAB_BAR_SPACE,
} from '@afro/common';
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { CalendarDays, Heart, House, MessageCircle, Search, UserRound } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useReduceMotion } from '@/lib/useReduceMotion';
import { useColorSchemeName } from '@/theme/useTheme';
import { useTabBarStore } from './tabBarStore';

/** Les verres, la pastille, les dimensions et l'animation : partagés avec le site (`@afro/common`, `utils/tabBar.ts`). */
const GLASS = TAB_BAR_GLASS;
const SUN = TAB_BAR_BADGE.background; // accent : la pastille de non-lus
const INK = TAB_BAR_BADGE.text;

/** Dimensions de la barre dépliée et du rond. */
const BAR_HEIGHT = TAB_BAR_SIZE.barHeight;
const BALL_SIZE = TAB_BAR_SIZE.ballSize;
const SIDE_MARGIN = TAB_BAR_SIZE.sideMargin;
/** Place à laisser en bas des écrans pour que la barre ne cache pas la fin du contenu. */
export const TAB_BAR_SPACE = SHARED_TAB_BAR_SPACE;

/** Une icône d'onglet : une icône Lucide, ou une des nôtres qui prend les mêmes props. */
export type TabIcon = ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
  testID?: string;
}>;

/** L'icône de chaque onglet client (nom du fichier dans app/(tabs)/) ; Événements : un calendrier (28/11/2026). */
const CLIENT_TAB_ICONS: Record<string, TabIcon> = {
  index: Search,
  favoris: Heart,
  evenements: CalendarDays,
  messages: MessageCircle,
  compte: UserRound,
};

function Badge({ count, edge, inBall = false }: { count: number; edge: string; inBall?: boolean }) {
  return (
    <View
      style={[styles.badge, { borderColor: edge }, inBall && styles.badgeInBall]}
      importantForAccessibility="no"
    >
      <Text style={styles.badgeText}>{badgeLabel(count)}</Text>
    </View>
  );
}

/**
 * La barre d'onglets en verre (maquette section 6, demande de Mouss du 24/11/2026).
 * - Dépliée : une pilule flottante translucide (flou de ce qui passe derrière), onglet actif en pastille claire.
 *   Icônes seules, sans texte (demande de Mouss du 24/11) : le nom de l'onglet reste lu par VoiceOver / TalkBack.
 * - Rétractée (on fait défiler vers le bas) : un rond qui ne garde que l'onglet actif et sa pastille.
 *   Toucher le rond, ou remonter, la redéplie.
 * - « Réduire les animations » : elle change d'état sans mouvement.
 * - Thème sombre : verre fumé, onglet actif en soleil (maquette section 7).
 * Le flou vient d'expo-blur : réel sur iPhone ; sur Android, un voile translucide sans flou.
 */
type GlassTabBarProps = BottomTabBarProps & {
  /** « pro » : la barre brune du mode prestataire. */
  variant?: 'client' | 'pro';
  /** L'icône de chaque onglet, par nom de fichier. */
  icons?: Record<string, TabIcon>;
};

export function GlassTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  variant = 'client',
  icons = CLIENT_TAB_ICONS,
}: GlassTabBarProps) {
  const { width } = useWindowDimensions();
  const collapsed = useTabBarStore((s) => s.collapsed);
  const expand = useTabBarStore((s) => s.expand);
  const hidden = useTabBarStore((s) => s.hiddenBy > 0);
  const reduceMotion = useReduceMotion();
  const scheme = useColorSchemeName();
  const glass = GLASS[variant === 'pro' ? 'pro' : scheme];
  const { t } = useTranslation();
  const fullWidth = width - SIDE_MARGIN * 2;

  // 0 = dépliée, 1 = rond. Animated de React Native (la largeur ne passe pas par le fil natif).
  const [progress] = useState(() => new Animated.Value(collapsed ? 1 : 0));
  useEffect(() => {
    const toValue = collapsed ? 1 : 0;
    if (reduceMotion) {
      progress.setValue(toValue);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue,
      duration: TAB_BAR_ANIMATION.durationMs,
      easing: Easing.bezier(...TAB_BAR_ANIMATION.easing),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [collapsed, progress, reduceMotion]);

  // Changer d'onglet redéplie toujours la barre.
  useEffect(() => {
    expand();
  }, [state.index, expand]);

  const barStyle = {
    width: progress.interpolate({ inputRange: [0, 1], outputRange: [fullWidth, BALL_SIZE] }),
    height: progress.interpolate({ inputRange: [0, 1], outputRange: [BAR_HEIGHT, BALL_SIZE] }),
  };
  const tabsStyle = {
    opacity: progress.interpolate({
      inputRange: [...TAB_BAR_ANIMATION.tabsFade],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    }),
  };
  // Les libellés sous les icônes : un simple fondu, piloté par la MÊME valeur que la rétractation
  // (ils s'effacent un peu avant les icônes, puis reviennent avec elles).
  const labelStyle = {
    opacity: progress.interpolate({
      inputRange: [...TAB_BAR_ANIMATION.labelsFade],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    }),
  };
  const ballStyle = {
    opacity: progress.interpolate({
      inputRange: [...TAB_BAR_ANIMATION.ballFade],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    }),
  };

  const activeRoute = state.routes[state.index]!;
  const activeOptions = descriptors[activeRoute.key]!.options;
  const ActiveIcon = icons[activeRoute.name] ?? House;
  const activeBadge = Number(activeOptions.tabBarBadge ?? 0);

  // Un écran a posé sa propre barre à la place (ex. les actions du mode sélection de Messages).
  if (hidden) return null;

  return (
    <Animated.View
      style={[
        styles.bar,
        {
          bottom: insets.bottom + TAB_BAR_SIZE.bottomGap,
          borderColor: glass.edge,
          boxShadow: glass.shadow,
        },
        barStyle,
      ]}
      testID={variant === 'pro' ? 'glass-tab-bar-pro' : 'glass-tab-bar'}
    >
      {/* Le verre : flou + voile clair + reflet en haut. */}
      <BlurView
        intensity={TAB_BAR_BLUR_INTENSITY}
        tint={glass.tint}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: glass.veil }]}
        pointerEvents="none"
      />

      {/* Les 5 onglets (barre dépliée). */}
      <Animated.View
        style={[styles.tabs, { width: fullWidth }, tabsStyle]}
        pointerEvents={collapsed ? 'none' : 'auto'}
        accessibilityRole="tablist"
        accessibilityElementsHidden={collapsed}
        importantForAccessibility={collapsed ? 'no-hide-descendants' : 'auto'}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]!;
          const focused = index === state.index;
          const Icon = icons[route.name] ?? House;
          const label = options.title ?? route.name;
          const badge = Number(options.tabBarBadge ?? 0);
          const color = focused ? glass.active : glass.inactive;
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              style={styles.tab}
            >
              <Icon
                size={TAB_BAR_SIZE.iconSize}
                color={color}
                strokeWidth={focused ? TAB_BAR_SIZE.activeStroke : TAB_BAR_SIZE.inactiveStroke}
                testID={`tab-icon-${route.name}`}
              />
              {/* Le nom, sous l'icône. Caché aux lecteurs d'écran : l'onglet l'annonce déjà (accessibilityLabel). */}
              <Animated.Text
                numberOfLines={1}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                testID={`tab-label-${route.name}`}
                style={[
                  styles.label,
                  // Halo de la couleur du verre : le nom se détache d'une photo ou d'un texte sombre derrière.
                  { color, textShadowColor: glass.halo, textShadowRadius: 2 },
                  focused && styles.labelActive,
                  labelStyle,
                ]}
              >
                {label}
              </Animated.Text>
              {badge > 0 ? <Badge count={badge} edge={glass.badgeEdge} /> : null}
            </Pressable>
          );
        })}
      </Animated.View>

      {/* Le rond (barre rétractée) : l'onglet actif seulement. */}
      <Animated.View
        style={[styles.ball, ballStyle]}
        pointerEvents={collapsed ? 'auto' : 'none'}
        accessibilityElementsHidden={!collapsed}
        importantForAccessibility={collapsed ? 'auto' : 'no-hide-descendants'}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('tabs.showTabs', { tab: activeOptions.title ?? activeRoute.name })}
          onPress={expand}
          style={styles.ballButton}
        >
          <ActiveIcon
            size={TAB_BAR_SIZE.ballIconSize}
            color={glass.active}
            strokeWidth={TAB_BAR_SIZE.activeStroke}
          />
          {activeBadge > 0 ? <Badge count={activeBadge} edge={glass.badgeEdge} inBall /> : null}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: SIDE_MARGIN,
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
  },
  tabs: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: TAB_BAR_SIZE.rowPadding,
  },
  tab: {
    width: TAB_BAR_SIZE.tabWidth,
    height: TAB_BAR_SIZE.tabHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  badge: {
    position: 'absolute',
    top: TAB_BAR_BADGE.inTab.top,
    right: TAB_BAR_BADGE.inTab.right,
    minWidth: TAB_BAR_BADGE.size,
    height: TAB_BAR_BADGE.size,
    paddingHorizontal: 4,
    borderRadius: TAB_BAR_BADGE.size / 2,
    borderWidth: TAB_BAR_BADGE.border,
    backgroundColor: SUN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInBall: { top: TAB_BAR_BADGE.inBall.top, right: TAB_BAR_BADGE.inBall.right },
  label: {
    // Un peu plus large que l'onglet (56) : « Événements » tient sur une ligne, sans changer la barre.
    width: TAB_BAR_SIZE.labelWidth,
    marginTop: TAB_BAR_SIZE.labelGap,
    fontFamily: 'Nunito_500Medium',
    fontSize: TAB_BAR_SIZE.labelSize,
    lineHeight: TAB_BAR_SIZE.labelLineHeight,
    textAlign: 'center',
  },
  labelActive: { fontFamily: 'Nunito_700Bold' },
  badgeText: { fontFamily: 'Nunito_700Bold', fontSize: TAB_BAR_BADGE.fontSize, color: INK },
  ball: { position: 'absolute', left: 0, top: 0, width: BALL_SIZE, height: BALL_SIZE },
  ballButton: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
