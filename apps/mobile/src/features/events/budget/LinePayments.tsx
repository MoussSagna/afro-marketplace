import {
  dueStep,
  formatPrice,
  nextPaymentStep,
  paymentSteps,
  useAddEventPayment,
  useDeleteEventPayment,
  type BudgetDue,
  type BudgetLine,
  type EventPayment,
  type PaymentStep,
} from '@afro/common';
import { Check, Clock, Info, Pencil, Trash2, type LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { shortDateWithYear, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import { PaymentForm } from './PaymentForm';

/**
 * Une dépense et ses paiements, dans le panneau du bas : ce qui est payé, ce qui reste. Le montant d'un devis
 * accepté est figé ; une dépense ajoutée à la main se modifie (`onEdit`). Le panneau reste ouvert après un
 * paiement : la ligne ajoutée le confirme (un toast serait caché derrière).
 */
export function LinePayments({
  eventId,
  line,
  subtitle,
  cancelled,
  onEdit,
  onSeeBooking,
}: {
  eventId: string;
  line: BudgetLine;
  /** Le poste, et d'où vient la dépense. */
  subtitle: string;
  /** Réservation annulée : on peut seulement retirer un paiement, une fois remboursé. */
  cancelled: boolean;
  onEdit(): void;
  onSeeBooking(): void;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const [paying, setPaying] = useState(false);
  const addPayment = useAddEventPayment(eventId);
  const removePayment = useDeleteEventPayment(eventId);
  const steps = paymentSteps(line);
  const manual = line.source === 'manual';

  return (
    <>
      <Text size="sm" tone="muted">
        {subtitle}
      </Text>
      <View
        accessible
        className="flex-row items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3.5"
      >
        <Text weight="bold" className="flex-1">
          {t(manual ? 'events.budgetTab.amountDue' : 'events.budgetTab.quoteAmount')}
        </Text>
        <Text weight="bold" className="text-[22px] leading-7">
          {formatPrice(line.amount, locale)}
        </Text>
      </View>

      <View accessibilityLabel={t('events.budgetTab.payments')} className="gap-3">
        {line.payments.map((payment, index) => (
          <PaidRow
            key={payment.id}
            payment={payment}
            step={steps[index]!}
            onRemove={() => removePayment.mutateAsync(payment.id)}
          />
        ))}
        {line.due.map((due) => (
          <DueRow key={due.kind} line={line} due={due} />
        ))}
      </View>

      {!manual && !paying ? (
        <View className="flex-row gap-3 rounded-2xl bg-muted p-4">
          <Info size={16} color={colors['muted-foreground']} />
          <Text size="sm" tone="muted" className="flex-1">
            {t(cancelled ? 'events.budgetTab.cancelledInfo' : 'events.budgetTab.bookingInfo')}
          </Text>
        </View>
      ) : null}

      {paying ? (
        <PaymentForm
          line={line}
          onCancel={() => setPaying(false)}
          onSubmit={async (input) => {
            await addPayment.mutateAsync(input);
            setPaying(false);
          }}
        />
      ) : (
        <View className="gap-2.5">
          {line.remaining > 0 ? (
            <Button
              fullWidth
              onPress={() => setPaying(true)}
              icon={<Check size={18} color={colors['cta-foreground']} />}
            >
              {t(`events.budgetTab.paySteps.${nextPaymentStep(line)}`)}
            </Button>
          ) : null}
          <Button
            variant="outline"
            fullWidth
            onPress={manual ? onEdit : onSeeBooking}
            icon={manual ? <Pencil size={18} color={colors.primary} /> : undefined}
          >
            {t(manual ? 'events.budgetTab.editExpense' : 'events.budgetTab.seeBooking')}
          </Button>
        </View>
      )}
    </>
  );
}

function Row({
  icon: Icon,
  tone,
  title,
  hint,
  late = false,
  amount,
  action,
}: {
  icon: LucideIcon;
  tone: 'success' | 'warning';
  title: string;
  hint: string;
  late?: boolean;
  amount: string;
  action?: ReactNode;
}) {
  const colors = useThemeColors();
  return (
    <View className="min-h-touch flex-row items-center gap-3">
      <View accessible className="flex-1 flex-row items-center gap-3">
        <View
          className={cn(
            'h-10 w-10 items-center justify-center rounded-full',
            tone === 'success' ? 'bg-success-muted' : 'bg-warning-muted',
          )}
        >
          <Icon size={20} color={colors[tone]} />
        </View>
        <View className="flex-1">
          <Text size="sm" weight="bold">
            {title}
          </Text>
          <Text size="sm" weight={late ? 'bold' : 'regular'} tone={late ? 'destructive' : 'muted'}>
            {hint}
          </Text>
        </View>
        <Text weight="bold">{amount}</Text>
      </View>
      {action}
    </View>
  );
}

/** Une somme qui reste à payer, et quand. */
function DueRow({ line, due }: { line: BudgetLine; due: BudgetDue }) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { step, late } = dueStep(line, due, todayIso());
  const date = due.on ? shortDateWithYear(due.on, locale) : '';
  const hint =
    step === 'deposit'
      ? t('events.budgetTab.dueNow')
      : !date
        ? t('events.budgetTab.dueNoDate')
        : late
          ? t('events.budgetTab.dueLate', { date })
          : line.source === 'booking'
            ? t('events.budgetTab.dueBefore', { date })
            : t('events.budgetTab.dueDay', { date });
  return (
    <Row
      icon={Clock}
      tone="warning"
      title={t(`events.budgetTab.dueSteps.${step}`)}
      hint={hint}
      late={late}
      amount={formatPrice(due.amount, locale)}
    />
  );
}

/** Un paiement noté. Le retirer se confirme sur place : pas de seconde fenêtre par-dessus. */
function PaidRow({
  payment,
  step,
  onRemove,
}: {
  payment: EventPayment;
  step: PaymentStep;
  onRemove(): Promise<unknown>;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const [removal, setRemoval] = useState<'idle' | 'confirm' | 'pending' | 'error'>('idle');
  const amount = formatPrice(payment.amount, locale);
  const day = shortDateWithYear(payment.paidOn, locale);

  async function remove() {
    setRemoval('pending');
    try {
      await onRemove();
    } catch {
      setRemoval('error');
    }
  }

  return (
    <View className="gap-2">
      <Row
        icon={Check}
        tone="success"
        title={t(`events.budgetTab.paidSteps.${step}`)}
        hint={
          payment.method
            ? `${day} · ${t(`events.budgetTab.methods.${payment.method}`).toLowerCase()}`
            : day
        }
        amount={amount}
        action={
          removal === 'idle' ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('events.budgetTab.removePayment', { amount })}
              onPress={() => setRemoval('confirm')}
              className="-mr-2 h-11 w-11 items-center justify-center rounded-full active:bg-muted"
            >
              <Trash2 size={18} color={colors['muted-foreground']} />
            </Pressable>
          ) : null
        }
      />
      {removal === 'idle' ? null : (
        <View className="gap-2.5 rounded-xl bg-destructive/10 p-3">
          <Text
            size="sm"
            weight="bold"
            tone="destructive"
            accessibilityRole={removal === 'error' ? 'alert' : undefined}
          >
            {t(
              removal === 'error' ? 'events.budgetTab.removeFailed' : 'events.budgetTab.removeAsk',
            )}
          </Text>
          <View className="flex-row gap-2.5">
            <Button
              variant="outline"
              size="md"
              className="flex-1"
              disabled={removal === 'pending'}
              onPress={() => setRemoval('idle')}
            >
              {t('events.budgetTab.keep')}
            </Button>
            <Button
              variant="destructive"
              size="md"
              className="flex-1"
              loading={removal === 'pending'}
              onPress={() => void remove()}
            >
              {t(removal === 'error' ? 'common.retry' : 'events.budgetTab.remove')}
            </Button>
          </View>
        </View>
      )}
    </View>
  );
}
