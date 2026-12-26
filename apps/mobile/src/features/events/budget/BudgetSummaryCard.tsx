import { formatPrice, type EventFinancesSummary } from '@afro/common';
import { useRouter } from 'expo-router';
import { Lock, Plus, SlidersHorizontal } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { BudgetRing, LEVEL_DOTS } from '../detail/BudgetRing';

/**
 * Le haut de l'onglet « Budget » : la jauge, ce qui reste, l'engagé, les devis reçus et ce qui est déjà payé.
 * Tous les montants viennent de `summarizeEventFinances` (@afro/common).
 */
export function BudgetSummaryCard({
  summary,
  eventId,
  onSplit,
}: {
  summary: EventFinancesSummary;
  eventId: string;
  /** Présent : invite à répartir le budget (aucun poste n'a encore de montant). */
  onSplit?(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const price = (cents: number) => formatPrice(cents, locale);
  const { total, committed, quoted, remaining, paid, toPay, level } = summary;
  const over = remaining !== null && remaining < 0;

  return (
    <Card className="gap-4 p-4" testID="budget-summary">
      <View className="flex-row items-center gap-4">
        <BudgetRing
          percent={summary.percent}
          level={level}
          committed={committed}
          total={total}
          quoted={quoted}
        />
        <View className="flex-1 gap-1">
          {remaining === null ? (
            <>
              <Text weight="bold">{t('events.detail.noBudget')}</Text>
              <Text size="sm" tone="muted">
                {t('events.budgetTab.noBudgetHint')}
              </Text>
            </>
          ) : (
            <View accessible>
              <Text
                weight="bold"
                tone={over ? 'destructive' : 'default'}
                className="text-[26px] leading-8"
              >
                {price(Math.abs(remaining))}
              </Text>
              <Text size="sm" weight="bold" tone={over ? 'destructive' : 'muted'}>
                {t(over ? 'events.budgetTab.exceeded' : 'events.budgetTab.available')}
              </Text>
            </View>
          )}
        </View>
      </View>

      {committed > 0 || quoted > 0 ? (
        <View className="flex-row gap-5">
          <Amount
            dot={LEVEL_DOTS[level]}
            value={price(committed)}
            label={t('events.budgetTab.committed')}
          />
          {quoted > 0 ? (
            <Amount
              dot="bg-muted-foreground/40"
              value={price(quoted)}
              label={t('events.budgetTab.quoted')}
            />
          ) : null}
        </View>
      ) : null}

      {total === null ? (
        <Button
          variant="outline"
          size="md"
          fullWidth
          onPress={() =>
            router.push({
              pathname: '/evenements/[eventId]/modifier',
              params: { eventId, etape: '4' },
            })
          }
          icon={<Plus size={18} color={colors.primary} />}
        >
          {t('events.detail.addBudget')}
        </Button>
      ) : (
        <View className="flex-row items-center gap-1.5">
          <Lock size={14} color={colors['muted-foreground']} />
          <Text size="sm" tone="muted" className="flex-1">
            {t('events.budgetTab.total', { amount: price(total) })}
          </Text>
        </View>
      )}

      {paid + toPay > 0 ? (
        <View className="gap-2 border-t border-border pt-4">
          <View className="flex-row flex-wrap justify-between gap-x-3">
            <Text size="sm" weight="semibold">
              {t('events.budgetTab.paid', { amount: price(paid) })}
            </Text>
            <Text size="sm" weight="semibold">
              {t('events.budgetTab.toPay', { amount: price(toPay) })}
            </Text>
          </View>
          <View className="h-2 overflow-hidden rounded-full bg-muted">
            <View
              className="h-full bg-success"
              style={{ width: `${(paid / (paid + toPay)) * 100}%` }}
            />
          </View>
        </View>
      ) : null}

      {onSplit ? (
        <View className="gap-2 border-t border-border pt-4">
          <Heading level={3}>{t('events.budgetTab.splitInvite')}</Heading>
          <Text size="sm" tone="muted">
            {t('events.budgetTab.splitInviteHint')}
          </Text>
          <Button
            variant="primary"
            size="md"
            fullWidth
            className="mt-1"
            onPress={onSplit}
            icon={<SlidersHorizontal size={18} color={colors['primary-foreground']} />}
          >
            {t('events.budgetTab.split')}
          </Button>
        </View>
      ) : null}
    </Card>
  );
}

function Amount({ dot, value, label }: { dot: string; value: string; label: string }) {
  return (
    <View accessible className="flex-row gap-2">
      <View className={cn('mt-2 h-2.5 w-2.5 rounded-full', dot)} />
      <View>
        <Text weight="bold">{value}</Text>
        <Text size="xs" tone="muted">
          {label}
        </Text>
      </View>
    </View>
  );
}
