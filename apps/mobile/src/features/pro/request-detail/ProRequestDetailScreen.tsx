import {
  ApiError,
  isQuoteRequestOpen,
  needsElision,
  requestSteps,
  useQuoteRequest,
  type QuoteRequestDetails,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle2, Ellipsis, FilePlus2, MessageCircle } from 'lucide-react-native';
import { useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppBottomSheetRef } from '@/components/AppBottomSheet';
import {
  DynamicHeader,
  HeaderButton,
  HeaderStatusBar,
  useDynamicHeader,
} from '@/components/dynamic-header';
import { QueryState } from '@/components/QueryState';
import { BackHeader, Button, Card, EmptyState, Heading, Text } from '@/components/ui';
import { palettes } from '@/theme/palette';
import { useThemeColors } from '@/theme/useTheme';
import { BookingPanel } from '../../bookings/BookingPanel';
import { EventBottomBar } from '../../events/EventChrome';
import { conversationHref } from '../../messaging/conversationHref';
import { QuoteCard } from '../../messaging/QuoteCard';
import { FromProposalBadge } from '../opportunities/FromProposalBadge';
import { DeclineRequestSheet } from './DeclineRequestSheet';
import { RequestActionsSheet } from './RequestActionsSheet';
import { RequestClientCard } from './RequestClientCard';
import { RequestDeadline } from './RequestDeadline';
import { RequestHero } from './RequestHero';
import { RequestSteps } from './RequestSteps';
import { RequestTiles } from './RequestTiles';

/**
 * Le détail d'une demande reçue, par-dessus les onglets pro, comme sur le site au téléphone (sprint T3) :
 * photo de l'événement sous le header dynamique, 6 cases (date, lieu, invités, budget, organisé, ce jour-là), délai
 * pour répondre, message, réservation, devis (le dernier d'abord), client et suivi. En bas : la conversation et
 * « Envoyer un devis » ; « Refuser la demande » est dans le menu « ⋯ ».
 * Après l'envoi d'un devis, le formulaire revient ici avec `?sent=1` : on l'annonce.
 */
export function ProRequestDetailScreen({ now: fixedNow }: { now?: Date }) {
  const { t } = useTranslation();
  const [now] = useState(() => fixedNow ?? new Date());
  const { id = '', sent } = useLocalSearchParams<{ id: string; sent?: string }>();
  const details = useQuoteRequest(id);
  if (details.data) return <RequestDetail details={details.data} sent={sent === '1'} now={now} />;
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title="" />
      <QueryState
        isPending={details.isPending}
        isError={details.isError && !isNotFound(details.error)}
        onRetry={() => void details.refetch()}
        loadingLabel={t('requests.loading')}
      >
        <EmptyState className="flex-1" title={t('requests.notFound')} />
      </QueryState>
    </SafeAreaView>
  );
}

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

function RequestDetail({
  details,
  sent,
  now,
}: {
  details: QuoteRequestDetails;
  sent: boolean;
  now: Date;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const header = useDynamicHeader();
  const { request, client, quotes, booking, conversationId } = details;
  const menu = useRef<AppBottomSheetRef>(null);
  const [declining, setDeclining] = useState(false);
  const [declined, setDeclined] = useState(false);

  const title = t(
    needsElision(client.firstName) ? 'proRequests.titleOfElided' : 'proRequests.titleOf',
    {
      type: t(`eventTypes.${request.eventType}`),
      name: client.firstName,
    },
  );
  const latestFirst = [...quotes].sort((a, b) => b.version - a.version);
  const open = isQuoteRequestOpen(request.status);
  const pending = request.status === 'pending';
  const talkLabel = t(pending ? 'requests.askQuestion' : 'proRequests.openConversation');
  const quoteLabel = t(quotes.length > 0 ? 'quoteForm.actionNewVersion' : 'quoteForm.action');
  const talk = () => router.push(conversationHref(conversationId, 'provider'));
  const makeQuote = () => router.push({ pathname: '/pro/devis/[id]', params: { id: request.id } });

  return (
    <View className="flex-1 bg-background">
      <HeaderStatusBar progress={header.headerProps.progress} />
      <Animated.ScrollView
        className="flex-1"
        contentContainerClassName="pb-6"
        testID="request-detail"
        {...header.scrollProps}
      >
        <View {...header.contentProps}>
          <RequestHero request={request} title={title} titleProps={header.titleProps} now={now} />
          <View className="gap-4 px-4 pt-3.5">
            {sent && request.status === 'quoted' ? <Done>{t('quoteForm.sent')}</Done> : null}
            {declined && request.status === 'declined' ? (
              <Done>{t('proRequests.declined')}</Done>
            ) : null}

            <FromProposalBadge requestId={request.id} />
            <View className="gap-2">
              <RequestTiles request={request} ownBookingId={booking?.id} />
              <RequestDeadline request={request} now={now} />
            </View>

            {request.status === 'declined' && request.declineReason ? (
              <Note>{t('proRequests.declineReasonShown', { reason: request.declineReason })}</Note>
            ) : null}
            {request.status === 'expired' ? <Note>{t('proRequests.expired')}</Note> : null}

            <Card className="gap-3 p-4">
              <Heading level={3}>{t('proRequests.theirMessage')}</Heading>
              <View className="rounded-r-xl border-l-4 border-cta bg-accent/10 px-4 py-3">
                <Text>{request.message}</Text>
              </View>
            </Card>

            {booking ? <BookingPanel booking={booking} side="provider" /> : null}

            {latestFirst.length > 0 ? (
              <View className="gap-3">
                <Heading level={3}>{t('proRequests.quotes')}</Heading>
                {latestFirst.map((quote) => (
                  <QuoteCard key={quote.id} quote={quote} />
                ))}
              </View>
            ) : null}

            <RequestClientCard client={client} />
            <RequestSteps steps={requestSteps(request, quotes, booking)} />
          </View>
        </View>
      </Animated.ScrollView>

      <DynamicHeader
        {...header.headerProps}
        title={title}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/pro/demandes'))}
        actions={
          // Les ronds restent crème dans les deux thèmes : l'icône garde la couleur du thème clair.
          <HeaderButton
            label={t('proRequests.moreActions')}
            onPress={() => menu.current?.present()}
          >
            <Ellipsis size={20} color={palettes.light.foreground} />
          </HeaderButton>
        }
      />

      <EventBottomBar>
        {open ? (
          <>
            <Button variant="ghost" className="px-4" accessibilityLabel={talkLabel} onPress={talk}>
              <MessageCircle size={20} color={colors.foreground} />
            </Button>
            <View className="flex-1">
              <Button
                variant="primary"
                fullWidth
                onPress={makeQuote}
                icon={<FilePlus2 size={18} color={colors['primary-foreground']} />}
              >
                {quoteLabel}
              </Button>
            </View>
          </>
        ) : (
          <View className="flex-1">
            <Button
              variant="primary"
              fullWidth
              onPress={talk}
              icon={<MessageCircle size={18} color={colors['primary-foreground']} />}
            >
              {talkLabel}
            </Button>
          </View>
        )}
      </EventBottomBar>

      <RequestActionsSheet
        ref={menu}
        talkLabel={talkLabel}
        onTalk={talk}
        quoteLabel={quoteLabel}
        onQuote={open ? makeQuote : undefined}
        onDecline={pending ? () => setDeclining(true) : undefined}
      />
      <DeclineRequestSheet
        requestId={request.id}
        visible={declining}
        onClose={() => setDeclining(false)}
        onDeclined={() => {
          setDeclining(false);
          setDeclined(true);
        }}
      />
    </View>
  );
}

/** Une action réussie (devis envoyé, demande refusée), annoncée par les lecteurs d'écran. */
function Done({ children }: { children: ReactNode }) {
  const colors = useThemeColors();
  return (
    <View
      accessibilityRole="alert"
      className="flex-row items-center gap-2 rounded-2xl bg-success-muted p-3"
    >
      <CheckCircle2 size={18} color={colors.success} />
      <Text size="sm" tone="success" className="flex-1">
        {children}
      </Text>
    </View>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <View className="rounded-2xl bg-muted p-3">
      <Text size="sm">{children}</Text>
    </View>
  );
}
