import type { EventType, QuoteRequestSummary } from '@afro/common';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { eventDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { EVENT_TYPE_PHOTOS } from '../../events/eventDisplay';
import { requestHref } from '../../requests/requestHref';
import { clientName } from '../clientName';
import { requestUrgency } from '../requestUrgency';
import { DashboardSection } from './DashboardSection';

/** La photo d'ambiance d'une demande (ses types ne sont pas tout à fait ceux des événements planifiés). */
const REQUEST_PHOTOS: Record<EventType, number> = {
  wedding: EVENT_TYPE_PHOTOS.wedding,
  birthday: EVENT_TYPE_PHOTOS.birthday,
  baptism: EVENT_TYPE_PHOTOS.baptism,
  corporate: EVENT_TYPE_PHOTOS.conference,
  funeral: EVENT_TYPE_PHOTOS.other,
  other: EVENT_TYPE_PHOTOS.other,
};
const SHOWN = 4;

/** Les 4 dernières demandes, quel que soit leur état ; « Tout voir » ouvre l'onglet Demandes. */
export function RecentRequests({ requests }: { requests: QuoteRequestSummary[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <DashboardSection
      title={t('pro.recent')}
      link={{ label: t('pro.seeAll'), onPress: () => router.navigate('/pro/demandes') }}
    >
      {requests.length === 0 ? (
        <Text size="sm" tone="muted">
          {t('pro.noRequest')}
        </Text>
      ) : (
        requests
          .slice(0, SHOWN)
          .map((summary, index) => (
            <RequestRow key={summary.request.id} summary={summary} first={index === 0} />
          ))
      )}
    </DashboardSection>
  );
}

function RequestRow({ summary, first }: { summary: QuoteRequestSummary; first: boolean }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const { request, client } = summary;
  const title = `${t(`eventTypes.${request.eventType}`)} · ${clientName(client)}`;
  const detail = [
    eventDay(request.eventDate, locale),
    request.eventCity,
    request.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const urgency = requestUrgency(request);
  return (
    <Pressable
      testID="recent-request"
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}, ${urgency.label}`}
      onPress={() => router.push(requestHref(request.id, 'provider'))}
      className={cn(
        'flex-row items-center gap-3 py-3 active:opacity-70',
        !first && 'border-t border-border',
      )}
    >
      <Image
        source={REQUEST_PHOTOS[request.eventType]}
        contentFit="cover"
        style={{ width: 64, height: 64, borderRadius: 12 }}
      />
      <View className="min-w-0 flex-1 gap-1">
        <Text size="sm" weight="bold" numberOfLines={1}>
          {title}
        </Text>
        <Text size="xs" tone="muted" numberOfLines={1}>
          {detail}
        </Text>
        <Badge variant={urgency.tone}>{urgency.label}</Badge>
      </View>
      <ChevronRight size={18} color={colors['muted-foreground']} />
    </Pressable>
  );
}
