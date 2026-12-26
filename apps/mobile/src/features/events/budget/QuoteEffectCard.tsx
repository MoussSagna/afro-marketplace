import { formatPrice, projectQuote, type Category, type EventFinancesSummary } from '@afro/common';
import { useRouter } from 'expo-router';
import { ArrowRight, FileText } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Chip, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { useThemeColors } from '@/theme/useTheme';
import { requestHref } from '../../requests/requestHref';
import { useBudgetPostName } from './useBudgetPostName';

/** « Si tu l'acceptes » : ce qu'un devis reçu changerait dans le budget. Plusieurs devis : on choisit lequel. */
export function QuoteEffectCard({
  summary,
  categories,
}: {
  summary: EventFinancesSummary;
  categories: Category[];
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const postNameOf = useBudgetPostName(categories);
  const [chosen, setChosen] = useState('');
  const quotes = summary.posts.flatMap((post) => post.quotes.map((quote) => ({ post, quote })));
  // Le devis choisi peut disparaître (accepté, retiré) : on revient au premier.
  const current = quotes.find((q) => q.quote.quoteRequestId === chosen) ?? quotes[0];
  if (!current) return null;

  const { post, quote } = current;
  const price = (cents: number) => formatPrice(cents, locale);
  const effect = projectQuote(summary, post, quote.amount);
  const postName = postNameOf(post);
  const percents =
    effect.percent === null || summary.percent === null
      ? null
      : { from: summary.percent, to: effect.percent };
  const margin = effect.postMargin;

  return (
    <Card className="gap-4 p-4" testID="quote-effect">
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-muted">
          <FileText size={20} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Heading level={3}>{t('events.budgetTab.quoteOf', { name: quote.providerName })}</Heading>
          <Text size="sm" tone="muted">
            {`${postName} · ${price(quote.amount)}`}
          </Text>
        </View>
      </View>

      {quotes.length > 1 ? (
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t('events.budgetTab.quoteChoice')}
          className="flex-row flex-wrap gap-2"
        >
          {quotes.map(({ quote: option }) => {
            const selected = option.quoteRequestId === quote.quoteRequestId;
            return (
              <Chip
                key={option.quoteRequestId}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                className="min-h-touch"
                selected={selected}
                onPress={() => setChosen(option.quoteRequestId)}
              >
                {`${option.providerName} · ${price(option.amount)}`}
              </Chip>
            );
          })}
        </View>
      ) : null}

      <View accessibilityLiveRegion="polite" className="gap-2 rounded-2xl bg-muted p-3.5">
        <Text size="sm" weight="bold" accessibilityRole="header">
          {t('events.budgetTab.ifAccepted')}
        </Text>
        <Effect
          label={t('events.budgetTab.effectCommitted')}
          tone={effect.level === 'over' ? 'destructive' : 'default'}
          value={percents ? t('events.budgetTab.effectPercent', percents) : price(effect.committed)}
          // La flèche ne se lit pas : VoiceOver dit « 0 % puis 4 % ».
          spoken={percents ? t('events.budgetTab.effectPercentLabel', percents) : undefined}
        />
        {effect.remaining === null ? null : (
          <Effect
            label={t(
              effect.remaining < 0 ? 'events.budgetTab.effectOver' : 'events.budgetTab.effectLeft',
            )}
            tone={effect.remaining < 0 ? 'destructive' : 'default'}
            value={price(Math.abs(effect.remaining))}
          />
        )}
        {margin === null ? null : (
          <Effect
            label={t('events.budgetTab.effectPost', { name: postName })}
            tone={margin < 0 ? 'destructive' : 'success'}
            value={
              margin === 0
                ? t('events.budgetTab.effectExact')
                : t(margin < 0 ? 'events.budgetTab.tooMuch' : 'events.budgetTab.effectMargin', {
                    amount: price(Math.abs(margin)),
                  })
            }
          />
        )}
      </View>

      <Button
        variant="primary"
        fullWidth
        onPress={() => router.push(requestHref(quote.quoteRequestId))}
        icon={<ArrowRight size={18} color={colors['primary-foreground']} />}
      >
        {t('events.budgetTab.seeQuote')}
      </Button>
    </Card>
  );
}

function Effect({
  label,
  value,
  spoken = value,
  tone,
}: {
  label: string;
  value: string;
  spoken?: string;
  tone: 'default' | 'success' | 'destructive';
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${label} : ${spoken}`}
      className="flex-row justify-between gap-3"
    >
      <Text size="sm" className="flex-1">
        {label}
      </Text>
      <Text size="sm" weight="bold" tone={tone}>
        {value}
      </Text>
    </View>
  );
}
