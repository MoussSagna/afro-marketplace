import { forwardRef, useEffect, useRef, useState, type ComponentType } from 'react';
import { FlatList, ScrollView, View } from 'react-native';

/**
 * Un faux Reanimated pour Jest (le vrai a besoin du moteur natif des « worklets »,
 * et ses propres faux ne se chargent pas avec Reanimated 4 dans Node).
 * Les animations sautent à leur valeur finale ; on teste le comportement, pas le mouvement.
 * N'expose que ce que l'app utilise : à compléter si un écran utilise autre chose.
 */
function createAnimatedComponent<P extends object>(Component: ComponentType<P>) {
  return forwardRef<unknown, P & { animatedProps?: object }>(function Animated(
    { animatedProps, ...props },
    ref,
  ) {
    const Any = Component as ComponentType<Record<string, unknown>>;
    return <Any ref={ref} {...props} {...animatedProps} />;
  });
}

function interpolate(value: number, input: number[], output: number[]) {
  if (value <= input[0]!) return output[0]!;
  for (let i = 1; i < input.length; i++) {
    if (value <= input[i]!) {
      const ratio = (value - input[i - 1]!) / (input[i]! - input[i - 1]!);
      return output[i - 1]! + ratio * (output[i]! - output[i - 1]!);
    }
  }
  return output[output.length - 1]!;
}

/**
 * Les animations d'entrée / de sortie / de déplacement (`entering={FadeIn.duration(200)}`) :
 * des objets dont chaque méthode renvoie l'objet lui-même. Sous Jest, elles ne font rien.
 */
function layoutAnimation(): Record<string, unknown> {
  const builder: Record<string, unknown> = {};
  for (const method of [
    'duration',
    'delay',
    'springify',
    'damping',
    'easing',
    'reduceMotion',
    'withInitialValues',
  ]) {
    builder[method] = () => builder;
  }
  return builder;
}

const identity = <T,>(value: T) => value;
const easing = () => identity;

export const reanimatedMock = {
  __esModule: true,
  default: {
    View: createAnimatedComponent(View),
    ScrollView: createAnimatedComponent(ScrollView),
    FlatList: createAnimatedComponent(FlatList),
    createAnimatedComponent,
  },
  createAnimatedComponent,
  interpolate,
  Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
  Easing: {
    linear: identity,
    ease: identity,
    bezier: easing,
    in: easing,
    out: easing,
    inOut: easing,
  },
  FadeIn: layoutAnimation(),
  FadeInDown: layoutAnimation(),
  FadeOut: layoutAnimation(),
  FadeOutDown: layoutAnimation(),
  ZoomIn: layoutAnimation(),
  ZoomOut: layoutAnimation(),
  LinearTransition: layoutAnimation(),
  ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
  // Gardée d'un rendu à l'autre, comme la vraie ; la changer ne re-rend rien.
  useSharedValue: <T,>(initial: T) =>
    useState(() => ({
      value: initial,
      set(next: T) {
        this.value = next;
      },
    }))[0],
  useAnimatedRef: () => useRef(null),
  useAnimatedStyle: (factory: () => object) => factory(),
  useDerivedValue: <T,>(factory: () => T) => ({
    get value() {
      return factory();
    },
  }),
  // Après chaque rendu, avec la valeur du moment (les fausses valeurs partagées ne préviennent pas).
  useAnimatedReaction: (prepare: () => unknown, react: (now: unknown, before: unknown) => void) =>
    useEffect(() => react(prepare(), null)),
  // Le gestionnaire reçoit l'événement natif, comme le vrai (`event.contentOffset.y`).
  useAnimatedScrollHandler:
    (handler: (event: unknown) => void) => (event: { nativeEvent?: unknown }) =>
      handler(event.nativeEvent ?? event),
  useAnimatedProps: (factory: () => object) => factory(),
  useReducedMotion: jest.fn(() => false),
  withTiming: identity,
  withSpring: identity,
  withDelay: (_delay: number, value: unknown) => value,
  withRepeat: identity,
  withSequence: (...values: unknown[]) => values[values.length - 1],
};
