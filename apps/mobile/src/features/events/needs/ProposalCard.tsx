import {
  canRequestEventQuote,
  formatPrice,
  type EventDetails,
  type ReceivedProposal,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { BadgeCheck, FileText, Send, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Button, Card, Photo, Rating, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { useThemeColors } from '@/theme/useTheme';
import { profileHref } from '../../providers/profileHref';
import { requestHref } from '../../requests/requestHref';
import { EventProviderStatusBadge } from '../EventBadges';

/**
 * Une proposition reçue : le prestataire (sa fiche au toucher), son message, son prix indicatif, puis « Demander
 * le devis » (la demande, reprise de l'événement) ou « Décliner ». Devis déjà demandé : son statut et la demande.
 */
export function ProposalCard({
  received: { proposal, provider },
  eventId,
  entry,
  needFilled,
  onDecline,
}: {
  received: ReceivedProposal;
  eventId: string;
  /** Le prestataire dans l'événement, s'il y est déjà. */
  entry?: EventDetails['providers'][number];
  /** Besoin pourvu : plus de « Demander le devis » ni de « Décliner ». */
  needFilled: boolean;
  onDecline(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const name = provider.displayName;
  const requestId = entry?.link.quoteRequestId;
  return (
    <Card className="gap-3.5 p-4" testID={`proposal-${proposal.id}`}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={t('events.needs.detail.profileLabel', { name })}
        onPress={() => router.push(profileHref(provider.slug, eventId))}
        className="flex-row items-center gap-3 active:opacity-70"
      >
        <Photo uri={provider.coverUrl} className="h-14 w-14 rounded-xl" />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-1.5">
            <Text weight="bold" className="shrink">
              {name}
            </Text>
            {provider.isProVerified ? (
              <BadgeCheck
                size={16}
                color={colors.success}
                accessibilityLabel={t('common.verified')}
              />
            ) : null}
          </View>
          <View className="flex-row flex-wrap items-center gap-x-2.5">
            {provider.ratingCount > 0 ? (
              <Rating value={provider.ratingAverage} count={provider.ratingCount} />
            ) : null}
            <Text size="xs" tone="muted">
              {provider.city}
            </Text>
          </View>
          {proposal.priceFrom !== undefined ? (
            <Text size="sm" weight="bold">
              {t('events.needs.detail.priceFrom', {
                price: formatPrice(proposal.priceFrom, locale),
              })}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <Text>{proposal.message}</Text>
      {entry && !canRequestEventQuote(entry.status) ? (
        <View className="flex-row flex-wrap items-center justify-between gap-2.5">
          <EventProviderStatusBadge status={entry.status} />
          {requestId ? (
            <Button
              variant="outline"
              size="md"
              onPress={() => router.push(requestHref(requestId))}
              icon={<FileText size={17} color={colors.primary} />}
            >
              {t('events.detail.viewRequest')}
            </Button>
          ) : null}
        </View>
      ) : needFilled ? null : (
        <View className="flex-row items-center gap-2">
          <Button
            size="md"
            className="flex-1"
            accessibilityLabel={t('events.needs.detail.askQuoteLabel', { name })}
            onPress={() =>
              router.push({
                pathname: '/prestataires/[slug]/demande',
                params: { slug: provider.slug, evenement: eventId },
              })
            }
            icon={<Send size={17} color={colors['cta-foreground']} />}
          >
            {t('events.needs.detail.askQuote')}
          </Button>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('events.needs.detail.declineLabel', { name })}
            onPress={onDecline}
            className="h-11 w-11 items-center justify-center rounded-full border border-border active:bg-muted"
          >
            <X size={20} color={colors.foreground} />
          </Pressable>
        </View>
      )}
    </Card>
  );
}
