import { useMyProviderProfile, type QuoteRequest } from '@afro/common';
import { Image } from 'expo-image';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Defs, LinearGradient, Rect, Stop, Svg } from 'react-native-svg';
import { HEADER_BAR_HEIGHT } from '@/components/dynamic-header';
import { Badge, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { dayAndTime } from '@/lib/dates';
import { palettes } from '@/theme/palette';
import { REQUEST_PHOTOS } from '../requestPhotos';
import { requestUrgency } from '../requestUrgency';

/** La hauteur de la photo sous l'encoche ; elle grandit si le titre ou le texte agrandi prend plus de place. */
const PHOTO_HEIGHT = 260;
/** Le texte est toujours sur une photo assombrie : crème dans les deux thèmes. */
const CREAM = palettes.light['primary-foreground'];

/** Le haut du détail : la photo de l'événement, l'état, « Mariage d'Aïssatou », la date de réception, la formule. */
export function RequestHero({
  request,
  title,
  titleProps,
  now,
}: {
  request: QuoteRequest;
  title: string;
  /** Donne au header dynamique la position du titre (`useDynamicHeader`). */
  titleProps: ComponentProps<typeof View>;
  now: Date;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const insets = useSafeAreaInsets();
  const offerings = useMyProviderProfile().data?.offerings;
  const offering = offerings?.find((o) => o.id === request.offeringId);
  const urgency = requestUrgency(request, now);
  return (
    <View
      className="justify-end gap-1.5 px-[18px] pb-[18px]"
      style={{ minHeight: insets.top + PHOTO_HEIGHT, paddingTop: insets.top + HEADER_BAR_HEIGHT }}
    >
      <View
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Image
          source={REQUEST_PHOTOS[request.eventType]}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="request-shade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000" stopOpacity={0.35} />
              <Stop offset="0.4" stopColor="#000" stopOpacity={0.1} />
              <Stop offset="1" stopColor="#000" stopOpacity={0.85} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#request-shade)" />
        </Svg>
      </View>
      {/* Le fond des pastilles est parfois translucide : une base opaque les garde lisibles sur la photo. */}
      <View className="self-start rounded-full bg-card">
        <Badge variant={urgency.tone}>{urgency.label}</Badge>
      </View>
      <View {...titleProps}>
        <Heading style={{ color: CREAM }}>{title}</Heading>
      </View>
      <Text size="sm" style={{ color: CREAM }}>
        {t('proRequests.receivedAt', { date: dayAndTime(request.createdAt, locale) })}
      </Text>
      {offering ? (
        <Text size="sm" style={{ color: CREAM }}>
          {t('proRequests.offering', { name: offering.title })}
        </Text>
      ) : null}
    </View>
  );
}
