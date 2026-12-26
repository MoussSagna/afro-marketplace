import { dueStep, formatPrice, type BudgetLine, type EventFinancesSummary } from '@afro/common';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Card, Heading, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { shortDate, todayIso } from '@/lib/dates';

/** « À payer » : les acomptes, puis les sommes datées, puis le reste. Une ligne ouvre sa dépense. */
export function DueCard({
  due,
  onOpenLine,
}: {
  due: EventFinancesSummary['due'];
  onOpenLine(line: BudgetLine): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const today = todayIso();
  return (
    <LinesCard title={t('events.budgetTab.dueTitle')} note={t('events.budgetTab.dueNote')}>
      {due.map((item) => {
        const { step, late } = dueStep(item.line, item, today);
        return (
          <LineRow
            key={`${item.line.id}-${item.kind}`}
            badge={
              step === 'deposit'
                ? t('events.budgetTab.dueDeposit')
                : item.on
                  ? shortDate(item.on, locale)
                  : t('events.budgetTab.dueUndated')
            }
            late={late}
            hint={step === 'deposit' ? undefined : t(`events.budgetTab.dueSteps.${step}`)}
            label={item.line.label}
            amount={item.amount}
            onPress={() => onOpenLine(item.line)}
          />
        );
      })}
    </LinesCard>
  );
}

/** Une réservation annulée sur laquelle de l'argent a déjà été versé. */
export function CancelledCard({
  lines,
  onOpenLine,
}: {
  lines: BudgetLine[];
  onOpenLine(line: BudgetLine): void;
}) {
  const { t } = useTranslation();
  return (
    <LinesCard
      title={t('events.budgetTab.cancelledTitle')}
      note={t('events.budgetTab.cancelledNote')}
    >
      {lines.map((line) => (
        <LineRow
          key={line.id}
          badge={t('events.budgetTab.cancelledBadge')}
          label={line.label}
          amount={line.paid}
          onPress={() => onOpenLine(line)}
        />
      ))}
    </LinesCard>
  );
}

function LinesCard({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <Card className="gap-2 p-4">
      <Heading level={2}>{title}</Heading>
      <View>{children}</View>
      <Text size="sm" tone="muted">
        {note}
      </Text>
    </Card>
  );
}

function LineRow({
  badge,
  late = false,
  hint,
  label,
  amount,
  onPress,
}: {
  badge: string;
  late?: boolean;
  /** Lu par VoiceOver : l'écran montre déjà la date. */
  hint?: string;
  label: string;
  amount: number;
  onPress(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const price = formatPrice(amount, locale);
  const lateText = late ? t('events.budgetTab.late') : undefined;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[badge, label, lateText, hint, price].filter(Boolean).join(', ')}
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-3 py-1.5 active:opacity-70"
    >
      <View
        className={cn(
          'min-w-[84px] items-center rounded-[10px] px-2 py-1.5',
          late ? 'bg-destructive/10' : 'bg-muted',
        )}
      >
        <Text size="sm" weight="bold" tone={late ? 'destructive' : 'primary'}>
          {badge}
        </Text>
      </View>
      <View className="flex-1">
        <Text size="sm" weight="bold">
          {label}
        </Text>
        {lateText ? (
          <Text size="xs" weight="bold" tone="destructive">
            {lateText}
          </Text>
        ) : null}
      </View>
      <Text size="sm" weight="bold">
        {price}
      </Text>
    </Pressable>
  );
}
