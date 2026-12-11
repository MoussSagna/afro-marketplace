import type { ProviderSearchFilters } from '@afro/common';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, Pressable, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useReduceMotion } from '@/lib/useReduceMotion';
import { useThemeColors } from '@/theme/useTheme';
import { useSearchSummary } from './useSearchSummary';

/** En dessous de cette largeur (iPhone SE 375 px, Android 360 px…), on resserre les espaces et les boutons. */
const SMALL_SCREEN = 380;
/** L'entrée en mode recherche : 260 ms, sans rebond (entre 200 et 300 ms). */
const DURATION = 260;

type CompactSearchHeaderProps = {
  filters: ProviderSearchFilters;
  /** Le nombre de filtres actifs du panneau Filtres (pastille sur le bouton). */
  activeFilters: number;
  /** Montrer le bouton Filtres (mêmes règles que la pilule : pendant une recherche). Par défaut : oui. */
  showFilters?: boolean;
  /** Toucher le résumé : la recherche en plein écran, pour la modifier. */
  onOpen(): void;
  /** La flèche retour : quitte la recherche (même action que l'ancienne flèche de la pilule). */
  onBack(): void;
  onOpenFilters(): void;
};

/**
 * La barre de recherche compacte, façon Airbnb, affichée pendant une recherche (état « résultats ») :
 * sur une ligne, la flèche retour, le résumé sur deux lignes (« Recherche en cours » et
 * « Traiteur · Paris · 29 nov. · 150 invités ») et le bouton Filtres.
 * Elle ne change que la présentation : le résumé vient de `useSearchSummary`, les actions de `SearchScreen`
 * (effacer la recherche, ouvrir la recherche plein écran, ouvrir le panneau des filtres).
 *
 * Entrée (Animated, comme la transition des deux états de l'écran) : la barre se resserre (0,96 → 1) et apparaît,
 * la flèche arrive de la gauche, le résumé monte légèrement. Rien avec « Réduire les animations ».
 */
export function CompactSearchHeader({
  filters,
  activeFilters,
  showFilters = true,
  onOpen,
  onBack,
  onOpenFilters,
}: CompactSearchHeaderProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const summary = useSearchSummary(filters);
  const { width } = useWindowDimensions();
  const small = width < SMALL_SCREEN;
  // Zones tactiles : 48 px (44 sur petit écran) pour le retour, 52 px (48) pour les filtres.
  const backSize = small ? 44 : 48;
  const filtersSize = small ? 48 : 52;

  const reduceMotion = useReduceMotion();
  const [enter] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduceMotion) return;
    enter.setValue(0);
    const animation = Animated.timing(enter, {
      toValue: 1,
      duration: DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [enter, reduceMotion]);
  // Le résumé et les boutons arrivent un peu après la barre (les 40 % de la fin de l'animation).
  const late = enter.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1] });

  return (
    <View
      testID="compact-search-header"
      className={cn('mt-1.5 flex-row items-center', small ? 'gap-1.5 px-2' : 'gap-2 px-3')}
    >
      <Animated.View
        style={{
          opacity: late,
          transform: [
            { translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) },
          ],
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('search.clearSearch')}
          onPress={onBack}
          hitSlop={4}
          className="items-center justify-center rounded-full active:bg-muted"
          style={{ width: backSize, height: backSize }}
        >
          <ArrowLeft size={24} color={colors.foreground} strokeWidth={2} />
        </Pressable>
      </Animated.View>

      <Animated.View
        style={{
          flex: 1,
          opacity: enter,
          transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
        }}
      >
        <Pressable
          accessibilityRole="search"
          accessibilityLabel={`${summary.compactTitle}, ${summary.compactHint}`}
          accessibilityHint={t('search.openSearch')}
          onPress={onOpen}
          testID="compact-search-pill"
          className={cn(
            'min-h-[68px] items-center justify-center rounded-[40px] border border-border bg-card py-2 active:opacity-80',
            small ? 'px-4' : 'px-5',
          )}
          style={{ boxShadow: '0 6px 20px rgba(43, 26, 18, 0.12)' }}
        >
          <Text weight="bold" numberOfLines={1}>
            {summary.compactTitle}
          </Text>
          <Animated.View
            style={{
              opacity: late,
              transform: [
                { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [4, 0] }) },
              ],
            }}
          >
            <Text size="sm" tone="muted" numberOfLines={1} className="text-center">
              {summary.compactHint}
            </Text>
          </Animated.View>
        </Pressable>
      </Animated.View>

      {showFilters ? (
        <Animated.View style={{ opacity: late }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              activeFilters > 0
                ? t('search.filtersActive', { count: activeFilters })
                : t('search.filters')
            }
            onPress={onOpenFilters}
            className="items-center justify-center rounded-full bg-muted active:opacity-70"
            style={{ width: filtersSize, height: filtersSize }}
          >
            <SlidersHorizontal size={20} color={colors.foreground} />
            {activeFilters > 0 ? (
              <View className="absolute -right-0.5 -top-0.5 h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-primary px-1">
                <Text size="caption" weight="bold" tone="inverse">
                  {String(activeFilters)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}
