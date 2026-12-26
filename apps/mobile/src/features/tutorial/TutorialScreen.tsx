import type { AccountType, User } from '@afro/common';
import { useRouter, type Href } from 'expo-router';
import { useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { Button, Heading, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  AgendaIllustration,
  EventIllustration,
  ProviderPageIllustration,
  QuoteIllustration,
  RequestIllustration,
  SearchIllustration,
} from './illustrations';

/** Les images des trois fenêtres et les écrans ouverts à la fin, selon le type de compte. */
const TUTORIALS: Record<
  AccountType,
  { illustrations: readonly ComponentType[]; primary: Href; secondary: Href }
> = {
  client: {
    illustrations: [SearchIllustration, QuoteIllustration, EventIllustration],
    primary: '/evenements/nouveau',
    secondary: '/',
  },
  provider: {
    illustrations: [ProviderPageIllustration, RequestIllustration, AgendaIllustration],
    primary: '/pro/inscription',
    secondary: '/pro',
  },
};

const STEPS = [1, 2, 3] as const;
/** Sous cette hauteur (iPhone SE…), l'image est réduite pour que les boutons restent à l'écran. */
const SHORT_PHONE = 760;

/**
 * Les trois fenêtres du tutoriel, client ou prestataire : l'image en haut, le texte et les boutons en bas.
 * « Passer » ferme. La dernière propose une première action, ou « Terminer » en relecture.
 */
export function TutorialScreen({
  user,
  replay,
  onClose,
}: {
  user: Pick<User, 'firstName' | 'accountType'>;
  /** Ouvert depuis « Mon compte » : pas de « Bienvenue », et la fin ne change pas d'écran. */
  replay: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const short = useWindowDimensions().height < SHORT_PHONE;
  const [index, setIndex] = useState(0);
  const { illustrations, primary, secondary } = TUTORIALS[user.accountType];
  const step = STEPS[index]!;
  const last = index === STEPS.length - 1;
  const Illustration = illustrations[index]!;
  const words = `tutorial.${user.accountType}` as const;
  const title = t(`${words}.title${step}`);
  const eyebrow = [
    replay ? t('tutorial.begin') : t('tutorial.welcome', { name: user.firstName }),
    t('tutorial.then'),
    t('tutorial.finally'),
  ][index];

  function goTo(next: number) {
    setIndex(next);
    // VoiceOver reste sur le bouton touché : on lui lit la nouvelle fenêtre.
    const shown = STEPS[next]!;
    AccessibilityInfo.announceForAccessibility(
      `${t(`${words}.title${shown}`)}. ${t(`${words}.text${shown}`)}`,
    );
  }

  function finish(to: Href) {
    onClose();
    router.navigate(to);
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="flex-grow"
      bounces={false}
      testID="tutorial"
    >
      <View
        className="flex-grow rounded-b-[30px] bg-secondary px-6 pb-6"
        style={{ paddingTop: insets.top + 10 }}
      >
        <View className="min-h-touch flex-row items-center justify-between">
          <Logo variant="symbol" height={30} />
          {last ? null : (
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              className="min-h-touch justify-center px-2 active:opacity-70"
            >
              <Text weight="bold" tone="primary">
                {t('tutorial.skip')}
              </Text>
            </Pressable>
          )}
        </View>
        <Animated.View
          key={index}
          entering={index === 0 ? undefined : FadeIn.duration(250)}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={cn(
            'w-full max-w-[380px] flex-grow justify-center self-center',
            short ? '-my-6 min-h-[260px]' : 'min-h-[320px]',
          )}
          style={short ? { transform: [{ scale: 0.82 }] } : undefined}
        >
          <Illustration />
        </Animated.View>
      </View>

      <View className="gap-5 px-6 pt-6" style={{ paddingBottom: Math.max(insets.bottom, 20) }}>
        <View className="gap-2">
          <Text size="sm" weight="bold" className="text-title-accent">
            {eyebrow}
          </Text>
          <Heading>{title}</Heading>
          <Text tone="muted">{t(`${words}.text${step}`)}</Text>
        </View>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('tutorial.step', { step, total: STEPS.length })}
          className="flex-row gap-2 self-center"
        >
          {STEPS.map((position) => (
            <View
              key={position}
              className={cn(
                'h-[9px] rounded-full',
                position === step ? 'w-[26px] bg-ochre' : 'w-[9px] bg-secondary',
              )}
            />
          ))}
        </View>
        {/* Deux lignes réservées, pour que « Suivant » ne bouge pas d'une fenêtre à l'autre. */}
        <View className="min-h-[104px] gap-2">
          {last ? (
            <Button fullWidth onPress={() => (replay ? onClose() : finish(primary))}>
              {t(replay ? 'tutorial.finish' : `${words}.primary`)}
            </Button>
          ) : (
            <Button fullWidth onPress={() => goTo(index + 1)}>
              {t('tutorial.next')}
            </Button>
          )}
          {last && !replay ? (
            <Button variant="outline" fullWidth onPress={() => finish(secondary)}>
              {t(`${words}.secondary`)}
            </Button>
          ) : index > 0 ? (
            <Button variant="ghost" fullWidth onPress={() => goTo(index - 1)}>
              {t('tutorial.back')}
            </Button>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}
