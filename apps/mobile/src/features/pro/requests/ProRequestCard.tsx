import type { QuoteRequestSummary } from '@afro/common';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ChevronRight, FilePlus2, MessageCircle } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Button, Card, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { eventDay } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { conversationHref } from '../../messaging/conversationHref';
import { requestHref } from '../../requests/requestHref';
import { clientName } from '../clientName';
import { REQUEST_PHOTOS } from '../requestPhotos';
import { FromProposalBadge } from '../opportunities/FromProposalBadge';
import { requestUrgency } from '../requestUrgency';
import { useBudgetLabel } from '../../requests/useBudgetLabel';

/** Une demande reçue : photo, « type · client », date, ville et invités, état, budget ; à traiter, ses 2 actions. */
export function ProRequestCard({ summary, now }: { summary: QuoteRequestSummary; now: Date }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const { request, client, conversationId } = summary;
  const name = clientName(client);
  const title = `${t(`eventTypes.${request.eventType}`)} · ${name}`;
  const detail = [
    eventDay(request.eventDate, locale),
    request.eventCity,
    request.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const urgency = requestUrgency(request, now);
  const budget = useBudgetLabel()(request);

  return (
    <Card className="gap-3 rounded-2xl p-3.5">
      <Pressable
        testID="request-card"
        accessibilityRole="button"
        accessibilityLabel={[title, detail, urgency.label, budget].join(', ')}
        onPress={() => router.push(requestHref(request.id, 'provider'))}
        className="gap-2.5 active:opacity-70"
      >
        <View className="flex-row items-center gap-3">
          <Image
            source={REQUEST_PHOTOS[request.eventType]}
            contentFit="cover"
            style={{ width: 56, height: 56, borderRadius: 14 }}
          />
          <View className="min-w-0 flex-1">
            <Text weight="bold" numberOfLines={1}>
              {title}
            </Text>
            <Text size="xs" tone="muted">
              {detail}
            </Text>
          </View>
          <ChevronRight size={20} color={colors['muted-foreground']} />
        </View>
        <View className="flex-row items-center justify-between gap-3">
          <Badge variant={urgency.tone} className="self-center">
            {urgency.label}
          </Badge>
          <Text size="sm" weight="bold" className="shrink text-right">
            {budget}
          </Text>
        </View>
      </Pressable>
      <FromProposalBadge requestId={request.id} />
      {request.status === 'pending' ? (
        <View className="flex-row gap-2">
          <Button
            variant="primary"
            size="md"
            className="flex-1 px-2"
            accessibilityLabel={t('proRequests.makeQuoteFor', { name })}
            icon={<FilePlus2 size={18} color={colors['primary-foreground']} />}
            onPress={() => router.push({ pathname: '/pro/devis/[id]', params: { id: request.id } })}
          >
            {t('proRequests.makeQuote')}
          </Button>
          <Button
            variant="ghost"
            size="md"
            className="flex-1 px-2"
            accessibilityLabel={t('proRequests.writeTo', { name })}
            icon={<MessageCircle size={18} color={colors.foreground} />}
            onPress={() => router.push(conversationHref(conversationId, 'provider'))}
          >
            {t('proRequests.message')}
          </Button>
        </View>
      ) : null}
    </Card>
  );
}
