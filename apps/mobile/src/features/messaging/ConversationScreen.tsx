import {
  isQuoteRequestOpen,
  useConversations,
  useMarkConversationRead,
  useMessages,
  useQuoteRequest,
  type ConversationAction,
  type Message,
  type QuoteRequestDetails,
  type Side,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useEffect, useRef, type ComponentRef } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WenzeeLoader } from '@/components/brand/WenzeeLoader';
import { QueryState } from '@/components/QueryState';
import { Badge, EmptyState, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { shortDate, shortDay, todayIso } from '@/lib/dates';
import { useBottomInset } from '@/lib/useBottomInset';
import { useSessionStore } from '@/stores/session';
import { QuoteActions } from '../bookings/QuoteActions';
import { clientName } from '../pro/clientName';
import { requestHref } from '../requests/requestHref';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';
import { PersonAvatar } from './PersonAvatar';
import { QuoteCard } from './QuoteCard';
import { requestStatus } from './requestStatus';
import { DaySeparator } from './thread/DaySeparator';
import { RequestMessageCard } from './thread/RequestMessageCard';
import { RequestStatusStrip } from './thread/RequestStatusStrip';
import { ThreadHeader } from './thread/ThreadHeader';
import { ThreadMenu } from './thread/ThreadMenu';
import { useConversationAction } from './useConversationAction';

type Quote = QuoteRequestDetails['quotes'][number];
type ThreadItem = { at: string } & (
  { kind: 'message'; message: Message } | { kind: 'quote'; quote: Quote }
);

/** Les messages et les devis, dans l'ordre où ils sont arrivés (le devis s'affiche dans le fil). */
function threadItems(messages: Message[], quotes: Quote[]): ThreadItem[] {
  return [
    ...messages.map((message) => ({ kind: 'message' as const, message, at: message.createdAt })),
    ...quotes.map((quote) => ({ kind: 'quote' as const, quote, at: quote.createdAt })),
  ].sort((a, b) => a.at.localeCompare(b.at));
}

/** Le jour (sur le téléphone) d'un moment du fil : « 2026-11-23 ». */
const localDay = (isoDateTime: string) => todayIso(new Date(isoDateTime));

/**
 * Le fil d'une conversation (C4, maquette « Conversation avec devis »), par-dessus les onglets.
 * - En haut : le prestataire, l'événement et le badge de la demande.
 * - Le fil : messages, messages automatiques et devis. Il se rafraîchit toutes les 7 s.
 * - En bas : la zone d'écriture, jusqu'au bord de l'écran (elle porte la marge sûre), collée au clavier ; une demande close ferme la conversation.
 * À l'ouverture, la conversation est marquée comme lue (la pastille de l'onglet baisse).
 * Côté prestataire (S5, puis sprint T6 comme le site) : le client et son événement en haut avec le menu « ⋮ », le
 * bandeau d'état de la demande, les jours, ce que le client demande sous son premier message, et pas de boutons
 * sous les devis.
 */
export function ConversationScreen({ side = 'client' }: { side?: Side }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const userId = useSessionStore((s) => s.user?.id);
  const conversations = useConversations(side);
  const summary = conversations.data?.find((c) => c.conversation.id === id);
  const messages = useMessages(id);
  const details = useQuoteRequest(summary?.conversation.quoteRequestId ?? '');
  const bottom = useBottomInset();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  // À l'ouverture, et dès qu'un message arrive : la conversation est lue.
  const unread = summary?.unreadCount ?? 0;
  const { mutate: markRead } = useMarkConversationRead();
  // … sauf si on vient de la marquer « non lue » : on repart vers la liste, elle doit le rester.
  const leaving = useRef(false);
  useEffect(() => {
    if (unread > 0 && !leaving.current) markRead(id);
  }, [id, unread, markRead]);

  const goBack = () =>
    router.canGoBack()
      ? router.back()
      : router.replace(side === 'client' ? '/messages' : '/pro/messages');
  const seeRequest = (requestId: string) => router.push(requestHref(requestId, side));
  const action = useConversationAction();
  const runAndLeave = (name: ConversationAction) => {
    leaving.current = true;
    action.run(name, [id], {
      onDone: goBack,
      onFailed: () => {
        leaving.current = false;
      },
    });
  };

  const request = details.data?.request;
  const closed =
    request !== undefined && !isQuoteRequestOpen(request.status) && request.status !== 'accepted';
  const status = request ? requestStatus(request, side) : undefined;
  const name = !summary
    ? ''
    : side === 'client'
      ? summary.providerName
      : clientName(summary.otherParticipant);

  const items = threadItems(messages.data ?? [], details.data?.quotes ?? []);

  if (conversations.isSuccess && !summary) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <EmptyState className="flex-1" title={t('messages.notFound')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView testID="conversation-screen" className="flex-1 bg-background" edges={['top']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {side === 'client' ? (
          <ThreadHeader
            name={name}
            onBack={goBack}
            subtitle={
              request &&
              `${t(`eventTypes.${request.eventType}`)} · ${shortDay(request.eventDate, locale)}`
            }
          >
            {status ? <Badge variant={status.tone}>{status.label}</Badge> : null}
          </ThreadHeader>
        ) : (
          <ThreadHeader
            name={name}
            onBack={goBack}
            avatar={
              summary ? (
                <PersonAvatar
                  name={name}
                  uri={summary.otherParticipant.avatarUrl}
                  size={40}
                  colorId={summary.otherParticipant.id}
                />
              ) : null
            }
            subtitle={
              request &&
              [
                t(`eventTypes.${request.eventType}`),
                shortDate(request.eventDate, locale),
                request.guestCount ? t('search.guests', { count: request.guestCount }) : undefined,
              ]
                .filter(Boolean)
                .join(' · ')
            }
          >
            <ThreadMenu
              archived={summary?.archived ?? false}
              disabled={!summary || action.pending}
              onSeeRequest={request && (() => seeRequest(request.id))}
              onUnread={() => runAndLeave('unread')}
              onArchive={() => runAndLeave(summary?.archived ? 'unarchive' : 'archive')}
            />
          </ThreadHeader>
        )}
        {side === 'provider' && request ? (
          <RequestStatusStrip
            request={request}
            quoteAmount={details.data?.latestQuote?.totalAmount}
            onMakeQuote={() =>
              router.push({ pathname: '/pro/devis/[id]', params: { id: request.id } })
            }
            onSeeRequest={() => seeRequest(request.id)}
          />
        ) : null}

        <QueryState
          isPending={messages.isPending}
          isError={messages.isError}
          onRetry={() => void messages.refetch()}
          loadingLabel={t('messages.loadingMessages')}
          placeholder={
            <View className="flex-1 items-center justify-center">
              <WenzeeLoader size={64} label={t('messages.loadingMessages')} />
            </View>
          }
        >
          <ScrollView
            ref={scroll}
            className="flex-1"
            accessibilityLabel={t('messages.thread')}
            contentContainerClassName="gap-3 px-4 py-3"
            // On descend en bas du fil à l'ouverture et quand un message arrive.
            onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
            keyboardShouldPersistTaps="handled"
          >
            {items.map((item, index) => {
              const day = localDay(item.at);
              const newDay =
                side === 'provider' && (index === 0 || localDay(items[index - 1]!.at) !== day);
              return (
                <Fragment key={item.kind === 'message' ? item.message.id : item.quote.id}>
                  {newDay ? <DaySeparator day={day} /> : null}
                  {item.kind === 'message' ? (
                    <MessageBubble
                      message={item.message}
                      isMine={item.message.senderId === userId}
                      pro={side === 'provider'}
                    />
                  ) : (
                    <QuoteCard quote={item.quote}>
                      {details.data && side === 'client' ? (
                        <QuoteActions details={details.data} quote={item.quote} />
                      ) : null}
                    </QuoteCard>
                  )}
                  {side === 'provider' && index === 0 && request ? (
                    <RequestMessageCard request={request} onPress={() => seeRequest(request.id)} />
                  ) : null}
                </Fragment>
              );
            })}
          </ScrollView>
        </QueryState>

        {closed ? (
          <View
            testID="conversation-closed"
            className="border-t border-border bg-muted px-5 pt-4"
            style={{ paddingBottom: bottom + 8 }}
          >
            <Text size="sm" tone="muted" className="text-center">
              {t('messages.closed')}
            </Text>
          </View>
        ) : (
          <MessageComposer conversationId={id} accent={side === 'provider'} />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
