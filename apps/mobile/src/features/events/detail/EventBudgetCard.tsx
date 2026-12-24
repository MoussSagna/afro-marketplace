import {
  computeEventBudget,
  eventBudgetLineState,
  formatPrice,
  type Category,
  type EventBudgetLineState,
  type EventDetails,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronRight, Lock, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, Button, Card, Heading, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { BudgetRing } from './BudgetRing';

const LINE_DISPLAY = {
  committed: { label: 'events.detail.lineCommitted', badge: 'success' },
  quoted: { label: 'events.detail.lineQuoted', badge: 'warning' },
  waiting: { label: 'events.detail.lineWaiting', badge: 'muted' },
} as const satisfies Record<EventBudgetLineState, object>;

/**
 * La carte « Budget de l'événement » : la jauge, le total (privé), l'engagé, le reste ou le dépassement, et
 * les devis reçus (pas encore engagés). `detailed` (onglet Budget) : le détail par prestataire.
 * Tous les montants viennent de `computeEventBudget` (@afro/common) : rien n'est recalculé ici.
 */
export function EventBudgetCard({
  details,
  categories,
  detailed = false,
  onShowDetail,
}: {
  details: EventDetails;
  categories: Category[];
  detailed?: boolean;
  onShowDetail?(): void;
}) {
  const { event } = details;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const budget = computeEventBudget(details);
  const price = (cents: number) => formatPrice(cents, locale);

  return (
    <Card className="gap-3 p-4">
      <Heading level={2}>{t('events.detail.budgetTitle')}</Heading>
      <View className="flex-row items-center gap-4">
        <BudgetRing
          percent={budget.percent}
          overBudget={budget.overBudget}
          committed={budget.committed}
          total={budget.total}
        />
        <View className="flex-1 gap-2.5">
          {budget.total === null ? (
            <View className="gap-0.5">
              <Text weight="bold">{t('events.detail.noBudget')}</Text>
              <Text size="xs" tone="muted">
                {t('events.detail.noBudgetHint')}
              </Text>
            </View>
          ) : (
            <View accessible>
              <Text weight="bold" tone="primary" className="text-[24px] leading-7">
                {price(budget.total)}
              </Text>
              <View className="flex-row items-center gap-1">
                <Text size="xs" tone="muted">
                  {t('events.detail.budgetTotal')}
                </Text>
                <Lock size={12} color={colors['muted-foreground']} />
              </View>
            </View>
          )}
          <Amount
            dot="bg-primary"
            label={t('events.detail.budgetCommitted')}
            value={price(budget.committed)}
          />
          {budget.remaining === null ? null : budget.overBudget ? (
            <Amount
              dot="bg-destructive"
              label={t('events.detail.budgetOver')}
              value={price(-budget.remaining)}
              danger
            />
          ) : (
            <Amount
              dot="bg-muted"
              label={t('events.detail.budgetRemaining')}
              value={price(budget.remaining)}
            />
          )}
        </View>
      </View>

      {budget.pending > 0 ? (
        <Text size="sm" tone="muted">
          {t('events.detail.budgetPending', { amount: price(budget.pending) })}
        </Text>
      ) : null}

      {budget.total === null ? (
        <Button
          variant="outline"
          size="md"
          fullWidth
          onPress={() =>
            router.push({
              pathname: '/evenements/[eventId]/modifier',
              params: { eventId: event.id, etape: '4' },
            })
          }
          icon={<Plus size={18} color={colors.primary} />}
        >
          {t('events.detail.addBudget')}
        </Button>
      ) : null}

      {detailed ? <BudgetLines details={details} categories={categories} /> : null}

      {onShowDetail ? (
        <Button
          variant="secondary"
          size="md"
          fullWidth
          onPress={onShowDetail}
          icon={<ChevronRight size={18} color={colors['secondary-foreground']} />}
        >
          {t('events.detail.budgetDetail')}
        </Button>
      ) : null}
    </Card>
  );
}

function Amount({
  dot,
  label,
  value,
  danger = false,
}: {
  dot: string;
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <View accessible className="flex-row gap-2">
      <View className={cn('mt-2 h-2.5 w-2.5 rounded-full', dot)} />
      <View className="flex-1">
        <Text weight="bold" tone={danger ? 'destructive' : 'default'}>
          {value}
        </Text>
        <Text size="xs" tone={danger ? 'destructive' : 'muted'}>
          {label}
        </Text>
      </View>
    </View>
  );
}

/** Le détail par prestataire : engagé, devis reçu ou en attente, avec le montant. */
function BudgetLines({ details, categories }: { details: EventDetails; categories: Category[] }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const categoryName = useCategoryName();
  const lines = details.providers.flatMap((entry) => {
    const state = eventBudgetLineState(entry);
    return state ? [{ entry, state }] : [];
  });
  const { budget } = details.event;
  const range = budget && budget !== 'undecided' ? budget : null;

  return (
    <View className="border-t border-border">
      {lines.length === 0 ? (
        <Text size="sm" tone="muted" className="py-3">
          {t('events.detail.budgetNoLines')}
        </Text>
      ) : (
        <View accessibilityLabel={t('events.detail.budgetLines')}>
          {lines.map(({ entry: { provider, link, latestQuote }, state }) => {
            const { label, badge } = LINE_DISPLAY[state];
            const category = categories.find((c) => c.id === provider.categoryIds[0]);
            return (
              <View
                key={link.id}
                accessible
                className="flex-row items-center gap-2.5 border-b border-border py-3"
                testID={`budget-line-${provider.id}`}
              >
                <View className="flex-1">
                  <Text size="sm" weight="bold" numberOfLines={1}>
                    {provider.displayName}
                  </Text>
                  {category ? (
                    <Text size="xs" tone="muted" numberOfLines={1}>
                      {categoryName(category)}
                    </Text>
                  ) : null}
                </View>
                <View className="items-end gap-1">
                  <Text size="sm" weight="bold">
                    {latestQuote ? formatPrice(latestQuote.totalAmount, locale) : '—'}
                  </Text>
                  <Badge variant={badge} className="self-end">
                    {t(label)}
                  </Badge>
                </View>
              </View>
            );
          })}
        </View>
      )}
      <Text size="xs" tone="muted" className="mt-2.5">
        {`${t('events.detail.budgetAuto')} ${
          range
            ? t('events.detail.budgetRangeSeen', { range: t(`events.budgets.${range}`) })
            : t('events.detail.budgetRangeNone')
        }`}
      </Text>
    </View>
  );
}
