import { budgetLevel, computeEventBudget, formatPrice, type EventDetails } from '@afro/common';
import { useRouter } from 'expo-router';
import { ChevronRight, Lock, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { BudgetRing, LEVEL_DOTS } from './BudgetRing';

/**
 * La carte « Budget de l'événement » : la jauge, le total (privé), l'engagé, le reste ou le dépassement, et
 * les devis reçus (pas encore engagés). Le détail est dans l'onglet Budget.
 * Tous les montants viennent de `computeEventBudget` (@afro/common) : rien n'est recalculé ici.
 */
export function EventBudgetCard({
  details,
  onShowDetail,
}: {
  details: EventDetails;
  onShowDetail(): void;
}) {
  const { event } = details;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const budget = computeEventBudget(details);
  const level = budgetLevel(budget.total, budget.committed);
  const price = (cents: number) => formatPrice(cents, locale);

  return (
    <Card className="gap-3 p-4">
      <Heading level={2}>{t('events.detail.budgetTitle')}</Heading>
      <View className="flex-row items-center gap-4">
        <BudgetRing
          percent={budget.percent}
          level={level}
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
            dot={LEVEL_DOTS[level]}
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

      <Button
        variant="secondary"
        size="md"
        fullWidth
        onPress={onShowDetail}
        icon={<ChevronRight size={18} color={colors['secondary-foreground']} />}
      >
        {t('events.detail.budgetDetail')}
      </Button>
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
