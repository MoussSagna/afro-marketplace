import {
  QUOTE_EXPIRING_DAYS,
  formatPrice,
  quoteDaysLeft,
  toIsoDate,
  validQuotes,
  type EventQuoteGroup,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { Columns3 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Heading, Photo, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { useCompareText } from './useCompareText';

/** « Compare tes 3 devis de traiteur » : l'entrée du comparateur, dans l'onglet « Prestataires ». */
export function CompareQuotesCard({ eventId, group }: { eventId: string; group: EventQuoteGroup }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const { cardTitle } = useCompareText();
  const { category, received } = group;
  const valid = validQuotes(group);
  const prices = valid.map((e) => e.latestQuote.totalAmount);
  const low = formatPrice(Math.min(...prices), locale);
  const high = formatPrice(Math.max(...prices), locale);

  /** Le devis qui expire le plus tôt, sinon ceux déjà expirés, sinon rien. */
  function expiryHint() {
    // Le jour du serveur (UTC) : c'est lui qui refuse un devis expiré.
    const today = toIsoDate(new Date());
    const left = Math.min(...valid.map((e) => quoteDaysLeft(e.latestQuote.validUntil, today)));
    if (left <= 0) return t('events.compare.expiresToday');
    if (left <= QUOTE_EXPIRING_DAYS) return t('events.compare.expiresIn', { count: left });
    const expired = received.length - valid.length;
    return expired > 0 ? t('events.compare.expiredCount', { count: expired }) : undefined;
  }

  return (
    <Card className="gap-3 p-4" testID={`compare-${category.slug}`}>
      <View className="flex-row items-center gap-3">
        <View className="flex-row" importantForAccessibility="no-hide-descendants">
          {received.slice(0, 3).map(({ provider }, index) => (
            <Photo
              key={provider.id}
              uri={provider.coverUrl}
              className={cn('h-11 w-11 rounded-full border-2 border-card', index > 0 && '-ml-4')}
            />
          ))}
        </View>
        <View className="flex-1 gap-0.5">
          <Heading level={3}>{cardTitle(category, received.length)}</Heading>
          <Text size="sm" tone="muted">
            {[low === high ? low : t('events.compare.priceRange', { low, high }), expiryHint()]
              .filter(Boolean)
              .join(', ')}
          </Text>
        </View>
      </View>
      <Button
        size="md"
        fullWidth
        accessibilityRole="link"
        accessibilityLabel={t('events.compare.compareLabel', { name: categoryName(category) })}
        onPress={() =>
          router.push({
            pathname: '/evenements/[eventId]/comparer/[categorySlug]',
            params: { eventId, categorySlug: category.slug },
          })
        }
        icon={<Columns3 size={18} color={colors['cta-foreground']} />}
      >
        {t('events.compare.compare')}
      </Button>
    </Card>
  );
}
