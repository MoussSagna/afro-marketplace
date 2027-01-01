import { formatPrice, type Category, type EventDetails } from '@afro/common';
import { useRouter } from 'expo-router';
import { BadgeCheck, Check, FileText, MapPin, Undo2, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Button, Card, Photo, Rating, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { useThemeColors } from '@/theme/useTheme';
import { profileHref } from '../../providers/profileHref';
import { requestHref } from '../../requests/requestHref';
import { EventProviderStatusBadge } from '../EventBadges';

export type ProviderEntry = EventDetails['providers'][number];

/** Un prestataire de l'événement : photo, nom, catégorie, montant du devis, note, ville, et ses actions. */
export function EventProviderCard({
  entry,
  categories,
  busy,
  onRemove,
  onRetain,
}: {
  entry: ProviderEntry;
  categories: Category[];
  busy: boolean;
  onRemove(): void;
  onRetain(retained: boolean): void;
}) {
  const { provider, status, link, latestQuote } = entry;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const category = categories.find((c) => c.id === provider.categoryIds[0]);
  // Le montant du dernier devis (envoyé ou accepté), « devis expiré » passé sa date de validité ; « devis attendu » tant qu'il n'y en a pas.
  const amount =
    latestQuote && (latestQuote.status === 'sent' || latestQuote.status === 'accepted')
      ? formatPrice(latestQuote.totalAmount, locale)
      : latestQuote?.status === 'expired'
        ? t('events.detail.quoteExpired')
        : status === 'requested'
          ? t('events.detail.quoteExpected')
          : null;

  return (
    <Card className="gap-2 p-2.5" testID={`event-provider-${provider.id}`}>
      <View className="flex-row items-start gap-2">
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push(profileHref(provider.slug, link.eventId))}
          className="flex-1 flex-row items-center gap-3 active:opacity-70"
        >
          <Photo uri={provider.coverUrl} className="h-[58px] w-[58px] rounded-xl" />
          <View className="flex-1 gap-0.5">
            <View className="flex-row items-center gap-1.5">
              <Text weight="bold" numberOfLines={1} className="shrink">
                {provider.displayName}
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
              {category ? (
                <Text size="xs" tone="muted">
                  {categoryName(category)}
                </Text>
              ) : null}
              {amount ? (
                <Text size="xs" weight="bold">
                  {amount}
                </Text>
              ) : null}
              {provider.ratingCount > 0 ? (
                <Rating value={provider.ratingAverage} count={provider.ratingCount} />
              ) : null}
              <View className="flex-row items-center gap-1">
                <MapPin size={13} color={colors['muted-foreground']} />
                <Text size="xs" tone="muted">
                  {provider.city}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('events.detail.remove', { name: provider.displayName })}
          onPress={onRemove}
          hitSlop={6}
          className="h-9 w-9 items-center justify-center rounded-full active:bg-muted"
        >
          <X size={18} color={colors['muted-foreground']} />
        </Pressable>
      </View>

      {/* « Ajouté » n'a pas de badge, comme sur le site : il ressemblait à un bouton « + Ajouter ». */}
      {status !== 'added' ? (
        <View className="ml-[70px] flex-row flex-wrap items-center gap-2">
          <EventProviderStatusBadge status={status} />
          {status === 'received' ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onPress={() => onRetain(true)}
              icon={<Check size={15} color={colors.foreground} />}
            >
              {t('events.detail.retain')}
            </Button>
          ) : null}
          {status === 'retained' ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onPress={() => onRetain(false)}
              icon={<Undo2 size={15} color={colors.foreground} />}
            >
              {t('events.detail.unretain')}
            </Button>
          ) : null}
          {link.quoteRequestId ? (
            <Button
              variant="ghost"
              size="sm"
              onPress={() => router.push(requestHref(link.quoteRequestId!))}
              icon={<FileText size={15} color={colors.foreground} />}
            >
              {t('events.detail.viewRequest')}
            </Button>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}
