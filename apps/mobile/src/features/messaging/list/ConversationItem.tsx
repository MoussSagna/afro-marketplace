import type { QuoteRequestStatus, Side } from '@afro/common';
import { useRouter } from 'expo-router';
import { BadgeCheck, ChevronRight } from 'lucide-react-native';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Badge, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { conversationTime } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';
import type { ConversationEntry } from '../conversationList';
import { conversationHref } from '../conversationHref';
import { PersonAvatar } from '../PersonAvatar';
import { requestStatus } from '../requestStatus';
import { SelectCircle } from '../selection/SelectionControls';

/** Diamètre des avatars de la liste (tous identiques). */
export const CONVERSATION_AVATAR = 52;

/** Les demandes en cours : leur état s'affiche sur la ligne, côté prestataire. */
const ACTIVE: readonly QuoteRequestStatus[] = ['pending', 'quoted', 'accepted'];

/**
 * Côté prestataire, l'état de la demande prend la place de la catégorie (« À traiter · Mariage »).
 * Une conversation de la liste : avatar, nom (+ badge vérifié), catégorie, dernier message,
 * date à droite, et la pastille ocre des non-lus. Toute la ligne ouvre la conversation.
 * Non lue : nom et aperçu en gras, point ocre avant le nom, fond légèrement ocre.
 * Un appui long entre dans le mode sélection (cette conversation déjà cochée). En mode sélection, la
 * ligne devient une case à cocher : un rond à gauche, toucher la ligne coche ou décoche.
 */
export const ConversationItem = memo(function ConversationItem({
  entry,
  side,
  selecting = false,
  checked = false,
  onToggle,
  onLongPress,
}: {
  entry: ConversationEntry;
  side: Side;
  /** Le mode sélection est actif. */
  selecting?: boolean;
  checked?: boolean;
  onToggle?(id: string): void;
  /** Appui long (hors mode sélection) : on y entre avec cette conversation. */
  onLongPress?(id: string): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const userId = useSessionStore((s) => s.user?.id);
  const { summary, name, subtitle, avatarUrl, verified, request } = entry;
  const { conversation, lastMessage, unreadCount } = summary;
  const unread = unreadCount > 0;
  const preview = !lastMessage
    ? t('messages.noMessage')
    : lastMessage.senderId === userId && lastMessage.kind !== 'system'
      ? t('messages.you', { body: lastMessage.body })
      : lastMessage.body;
  // L'état d'une demande en cours ; close (déclinée, expirée…), il ne reste que le type d'événement.
  const status =
    side === 'provider' && request && ACTIVE.includes(request.status)
      ? requestStatus(request, side)
      : undefined;
  const statusLabel = status && [status.label, subtitle].filter(Boolean).join(' · ');
  const time = conversationTime(conversation.lastMessageAt, locale, t('messages.yesterday'));

  const details = [
    name,
    unread ? t('messages.unread', { count: unreadCount }) : undefined,
    verified ? t('common.verified') : undefined,
    statusLabel ?? subtitle,
    preview,
    time,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole={selecting ? 'checkbox' : 'button'}
      accessibilityState={selecting ? { checked } : undefined}
      accessibilityLabel={selecting ? t('messages.selection.checkbox', { name }) : details}
      accessibilityHint={selecting ? details : undefined}
      onPress={() =>
        selecting
          ? onToggle?.(conversation.id)
          : router.push(conversationHref(conversation.id, side))
      }
      onLongPress={!selecting && onLongPress ? () => onLongPress(conversation.id) : undefined}
      className={cn(
        'flex-row items-center gap-3.5 py-3 pl-5 pr-3 active:bg-muted',
        unread && 'bg-cta/10',
        selecting && checked && 'bg-cta/25',
      )}
    >
      {selecting ? <SelectCircle checked={checked} /> : null}
      <PersonAvatar
        name={name}
        uri={avatarUrl}
        size={CONVERSATION_AVATAR}
        colorId={side === 'provider' ? summary.otherParticipant.id : undefined}
      />

      <View className="min-w-0 flex-1 gap-px">
        <View className="flex-row items-center gap-1.5">
          {unread ? <View className="h-2.5 w-2.5 rounded-full bg-cta" /> : null}
          <Text
            size="sm"
            weight={unread ? 'bold' : 'semibold'}
            numberOfLines={1}
            className="shrink text-[16px] leading-[21px]"
          >
            {name}
          </Text>
          {verified ? (
            <BadgeCheck size={18} color={colors.background} fill={colors.cta} strokeWidth={2.2} />
          ) : null}
        </View>
        {subtitle && !status ? (
          <Text size="sm" tone="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
        <Text
          size="sm"
          numberOfLines={1}
          weight={unread ? 'bold' : 'regular'}
          className={cn(lastMessage?.kind === 'system' && 'italic')}
        >
          {preview}
        </Text>
        {status ? (
          <Badge variant={status.tone} className="mt-1">
            {statusLabel!}
          </Badge>
        ) : null}
      </View>

      <View className="items-end gap-2 self-stretch pt-0.5">
        <Text
          size="xs"
          weight={unread ? 'semibold' : 'regular'}
          tone={unread ? 'default' : 'muted'}
        >
          {time}
        </Text>
        {unread ? <UnreadIndicator count={unreadCount} /> : null}
      </View>
      {selecting ? null : <ChevronRight size={20} color={colors['muted-foreground']} />}
    </Pressable>
  );
});

/** Le rond ocre avec le nombre de messages non lus (« 9+ » au-delà). */
function UnreadIndicator({ count }: { count: number }) {
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      className="h-[22px] min-w-[22px] items-center justify-center rounded-full bg-cta px-1.5"
    >
      <Text size="caption" weight="bold" className="text-cta-foreground">
        {count > 9 ? '9+' : String(count)}
      </Text>
    </View>
  );
}
