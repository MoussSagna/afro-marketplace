import { useCallback } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { titleRevealProgress } from './useDynamicHeader';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/**
 * La barre des écrans d'onglet (Favoris, Événements, Messages, Compte), comme les grands titres d'iOS et comme
 * le site (`useTabRootHeader`) : en haut, seulement le grand titre, qui défile avec la page ; quand il sort de
 * l'écran, une barre fine apparaît avec le même titre.
 *
 * ```tsx
 * const header = useTabRootHeader(useCollapseOnScroll());
 * <ScrollView {...header.scrollProps}>
 *   <View {...header.titleProps}><Heading>Favoris</Heading></View>
 *   …
 * </ScrollView>
 * <TabRootHeader {...header.barProps} title="Favoris" />
 * ```
 *
 * `titleProps` se pose tout en haut du contenu qui défile (sa position y est mesurée).
 * `onScroll` : un autre suivi du défilement à garder (la barre d'onglets qui se rétracte).
 */
export function useTabRootHeader(onScroll?: (event: ScrollEvent) => void) {
  const scrollY = useSharedValue(0);
  const titleTop = useSharedValue(0);
  const titleHeight = useSharedValue(0);

  const handleScroll = useCallback(
    (event: ScrollEvent) => {
      // Une valeur partagée, pas un état : défiler ne re-rend pas la liste.
      scrollY.set(event.nativeEvent.contentOffset.y);
      onScroll?.(event);
    },
    [scrollY, onScroll],
  );
  const onLayout = useCallback(
    ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
      titleTop.set(layout.y);
      titleHeight.set(layout.height);
    },
    [titleTop, titleHeight],
  );
  // Le grand titre est tout en haut, déjà à la place de la barre : elle n'arrive que quand il sort par le haut
  // de l'écran (0), pas dès qu'il passe sous elle. Sans défilement, elle est donc toujours cachée.
  const progress = useDerivedValue(() =>
    titleRevealProgress(scrollY.value, titleTop.value, titleHeight.value, 0),
  );

  return {
    scrollProps: { onScroll: handleScroll, scrollEventThrottle: 16 },
    titleProps: { onLayout },
    barProps: { progress, scrollY },
  };
}
