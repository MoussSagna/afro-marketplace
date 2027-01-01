import type { AccountType, User } from '@afro/common';
import { useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { vars } from 'nativewind';
import { useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Pressable, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { Button, Text } from '@/components/ui';
import { cssVariables, palettes } from '@/theme/palette';
import {
  AgendaCard,
  EventCard,
  ProviderCard,
  QuoteCard,
  RequestCard,
  SearchCard,
} from './onboardingCards';
import { ONBOARDING_IMAGES } from './onboardingImages';
import { OnboardingPage, type OnboardingPageContent } from './OnboardingPage';

const STEPS = [1, 2, 3] as const;
const LAST = STEPS.length - 1;

const CARDS: Record<AccountType, readonly ComponentType[]> = {
  client: [SearchCard, QuoteCard, EventCard],
  provider: [ProviderCard, RequestCard, AgendaCard],
};

/** Toujours les couleurs du thème clair : les pages sont des photos sur fond brun, dans les deux thèmes. */
const LIGHT = vars(cssVariables('light'));

/**
 * L'onboarding de l'app (maquette validée le 26/12/2026) : trois pages plein écran à faire glisser, dans une
 * FlatList animée par Reanimated. Sans compte (premier lancement) et pour un client, il présente la recherche,
 * le devis et l'événement ; pour un prestataire, sa page, les demandes et l'agenda. « Passer » ferme.
 */
export function TutorialScreen({
  user,
  replay,
  onClose,
}: {
  /** `null` : pas encore de compte. */
  user: Pick<User, 'accountType'> | null;
  /** Ouvert depuis « Mon compte » : la fin ne change pas d'écran. */
  replay: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const list = useAnimatedRef<Animated.FlatList<OnboardingPageContent>>();
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });
  const [index, setIndex] = useState(0);
  const last = index === LAST;

  const type = user?.accountType ?? 'client';
  const pages = STEPS.map((step, position): OnboardingPageContent => ({
    image: ONBOARDING_IMAGES[type][position]!,
    Card: CARDS[type][position]!,
    title: t(`tutorial.${type}.title${step}`),
    text: t(`tutorial.${type}.text${step}`),
  }));

  /** La page a changé, au doigt ou au bouton : VoiceOver lit la nouvelle. */
  function show(next: number) {
    const page = pages[next];
    if (!page || next === index) return;
    setIndex(next);
    AccessibilityInfo.announceForAccessibility(`${page.title}. ${page.text}`);
  }

  function goTo(next: number) {
    if (!pages[next]) return;
    list.current?.scrollToOffset({ offset: next * width, animated: !still });
    show(next);
  }

  function finish(href?: Href) {
    onClose();
    if (href) router.navigate(href);
  }

  return (
    <View
      className="flex-1"
      style={[LIGHT, { backgroundColor: palettes.light.foreground }]}
      testID="tutorial"
    >
      <StatusBar style="light" />
      <Animated.FlatList
        ref={list}
        data={pages}
        keyExtractor={(_, position) => String(position)}
        renderItem={({ item, index: position }) => (
          <OnboardingPage
            page={item}
            index={position}
            width={width}
            scrollX={scrollX}
            current={position === index}
            still={still}
          />
        )}
        extraData={index}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        // Trois pages : toutes prêtes, pour que les photos ne clignotent pas en glissant.
        initialNumToRender={STEPS.length}
        getItemLayout={(_, position) => ({
          length: width,
          offset: position * width,
          index: position,
        })}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(event) => show(Math.round(event.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
        testID="onboarding-pages"
      />

      {/* Posé par-dessus les pages : il ne glisse pas avec elles. */}
      <View
        className="absolute inset-x-0 min-h-touch flex-row items-center justify-between px-6"
        style={{ top: insets.top + 6 }}
        pointerEvents="box-none"
      >
        <Logo variant="symbolLight" height={32} />
        {last ? null : (
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="min-h-touch justify-center px-2 active:opacity-70"
          >
            <Text weight="bold" className="text-white">
              {t('tutorial.skip')}
            </Text>
          </Pressable>
        )}
      </View>

      <View className="gap-[18px] px-6 pt-4" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        {/* « Réglable » : au lecteur d'écran, balayer vers le haut ou le bas change de page. */}
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={t('tutorial.step', { step: index + 1, total: STEPS.length })}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) =>
            goTo(index + (nativeEvent.actionName === 'increment' ? 1 : -1))
          }
          className="flex-row gap-2 self-center"
        >
          {STEPS.map((step, position) => (
            <Dot key={step} index={position} width={width} scrollX={scrollX} />
          ))}
        </View>
        {/* Deux lignes réservées, pour que le bouton ne bouge pas d'une page à l'autre. */}
        <View className="min-h-[100px] gap-1">
          {!last ? (
            <Button fullWidth onPress={() => goTo(index + 1)}>
              {t('tutorial.next')}
            </Button>
          ) : replay ? (
            <Button fullWidth onPress={() => finish()}>
              {t('tutorial.finish')}
            </Button>
          ) : type === 'provider' ? (
            <>
              <Button fullWidth onPress={() => finish('/pro/inscription')}>
                {t('tutorial.provider.primary')}
              </Button>
              <TextButton onPress={() => finish()}>{t('tutorial.provider.secondary')}</TextButton>
            </>
          ) : user ? (
            <Button fullWidth onPress={() => finish('/')}>
              {t('tutorial.client.primary')}
            </Button>
          ) : (
            <>
              <Button fullWidth onPress={() => finish()}>
                {t('tutorial.client.primary')}
              </Button>
              <TextButton onPress={() => finish('/connexion')}>
                {t('tutorial.client.secondary')}
              </TextButton>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

/** Un point, qui s'allonge à mesure que sa page arrive. */
function Dot({
  index,
  width,
  scrollX,
}: {
  index: number;
  width: number;
  scrollX: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const near = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0, 1, 0],
      Extrapolation.CLAMP,
    );
    return { width: 8 + near * 18, opacity: 0.35 + near * 0.65 };
  });
  return <Animated.View style={style} className="h-2 rounded-full bg-cta" />;
}

function TextButton({ onPress, children }: { onPress(): void; children: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-touch items-center justify-center active:opacity-70"
    >
      <Text weight="bold" className="text-white">
        {children}
      </Text>
    </Pressable>
  );
}
