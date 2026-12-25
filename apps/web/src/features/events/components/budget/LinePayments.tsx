import {
  formatPrice,
  type AddEventPaymentInput,
  type BudgetLine,
  type EventPayment,
} from '@afro/common';
import { Check, Clock, Info, Pencil, Trash2, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { formatDayMonthYear } from '@/lib/dates';
import { cn } from '@/lib/utils';
import {
  PAYMENT_METHOD_LABELS,
  dueDisplay,
  payLabel,
  paymentTitles,
} from '../../lib/budgetDisplay';
import { todayInParis } from '../../lib/eventDisplay';
import { PaymentForm } from './PaymentForm';

/**
 * Une dépense et ses paiements : ce qui est payé, ce qui reste. Le montant d'un devis accepté est figé ; une
 * dépense ajoutée à la main se modifie (`onEdit`).
 */
export function LinePayments({
  line,
  cancelled,
  onEdit,
  onAdd,
  onRemove,
}: {
  line: BudgetLine;
  /** Réservation annulée : on peut seulement retirer un paiement, une fois remboursé. */
  cancelled: boolean;
  onEdit?(): void;
  /** Rejettent avec l'erreur du serveur. */
  onAdd(input: AddEventPaymentInput): Promise<unknown>;
  onRemove(paymentId: string): Promise<unknown>;
}) {
  const [paying, setPaying] = useState(false);
  const today = todayInParis();
  const titles = paymentTitles(line);

  const secondary = onEdit ? (
    <Button
      variant="outline"
      size="lg"
      className="h-12 rounded-full px-5 font-bold"
      onClick={onEdit}
    >
      <Pencil aria-hidden />
      Modifier la dépense
    </Button>
  ) : (
    <Button asChild variant="outline" size="lg" className="h-12 rounded-full px-5 font-bold">
      <Link to={`/espace/demandes/${line.quoteRequestId}`}>Voir la réservation</Link>
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3.5 font-bold">
        {line.source === 'manual' ? 'Montant' : 'Montant du devis'}
        <b className="text-2xl font-black tabular-nums">{formatPrice(line.amount)}</b>
      </p>

      <ul aria-label="Paiements" className="flex flex-col gap-3">
        {line.payments.map((payment, index) => (
          <PaidRow
            key={payment.id}
            payment={payment}
            title={titles[index]!}
            onRemove={() => onRemove(payment.id)}
          />
        ))}
        {line.due.map((due) => {
          const { title, hint, late } = dueDisplay(line, due, today);
          return (
            <Row
              key={due.kind}
              icon={Clock}
              iconClass="bg-warning-muted text-warning"
              title={title}
              hint={hint}
              hintClass={late ? 'font-bold text-destructive' : undefined}
              amount={due.amount}
            />
          );
        })}
      </ul>

      {line.source === 'booking' && !paying && (
        <p className="flex gap-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          {cancelled
            ? 'Cette réservation est annulée : elle ne compte plus dans ton budget engagé. Une fois remboursé, retire le paiement.'
            : 'Ce montant vient du devis accepté : il ne se modifie pas ici. Si tu annules la réservation, il sort de ton budget.'}
        </p>
      )}

      {paying ? (
        <PaymentForm
          line={line}
          onCancel={() => setPaying(false)}
          onSubmit={async (input) => {
            await onAdd(input);
            setPaying(false);
          }}
        />
      ) : (
        <div className="mt-1 flex flex-col-reverse gap-2.5 md:flex-row md:justify-end">
          {secondary}
          {line.remaining > 0 && (
            <Button
              variant="cta"
              size="lg"
              className="h-12 rounded-full text-base has-[>svg]:px-6"
              onClick={() => setPaying(true)}
            >
              <Check aria-hidden />
              {payLabel(line)}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Row({
  icon: Icon,
  iconClass,
  title,
  hint,
  hintClass,
  amount,
  action,
  children,
}: {
  icon: LucideIcon;
  iconClass: string;
  title: string;
  hint: string;
  hintClass?: string;
  amount: number;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li>
      <div className="flex min-h-11 items-center gap-3">
        <span
          aria-hidden
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full',
            iconClass,
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] leading-tight">{title}</b>
          <span className={cn('text-sm text-muted-foreground', hintClass)}>{hint}</span>
        </span>
        <b className="shrink-0 tabular-nums">{formatPrice(amount)}</b>
        {action}
      </div>
      {children}
    </li>
  );
}

/** Un paiement noté. Le retirer se confirme sur place : pas de seconde fenêtre par-dessus. */
function PaidRow({
  payment,
  title,
  onRemove,
}: {
  payment: EventPayment;
  title: string;
  onRemove(): Promise<unknown>;
}) {
  const [step, setStep] = useState<'idle' | 'confirm' | 'pending' | 'error'>('idle');
  const day = formatDayMonthYear(payment.paidOn);
  return (
    <Row
      icon={Check}
      iconClass="bg-success-muted text-success"
      title={title}
      hint={
        payment.method ? `${day} · ${PAYMENT_METHOD_LABELS[payment.method].toLowerCase()}` : day
      }
      amount={payment.amount}
      action={
        step === 'idle' && (
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 size-11 shrink-0 rounded-full text-muted-foreground"
            aria-label={`Retirer le paiement de ${formatPrice(payment.amount)}`}
            onClick={() => setStep('confirm')}
          >
            <Trash2 aria-hidden />
          </Button>
        )
      }
    >
      {step !== 'idle' && (
        <div
          role="group"
          aria-label="Retirer ce paiement ?"
          className="mt-2 flex flex-wrap items-center justify-end gap-2 rounded-xl bg-red-50 p-3"
        >
          <p
            role={step === 'error' ? 'alert' : undefined}
            className="mr-auto text-sm font-bold text-destructive"
          >
            {step === 'error' ? 'Le paiement n’a pas pu être retiré.' : 'Retirer ce paiement ?'}
          </p>
          <Button
            autoFocus
            variant="outline"
            className="h-11 rounded-full px-4 font-bold"
            onClick={() => setStep('idle')}
          >
            Garder
          </Button>
          <Button
            variant="destructive"
            className="h-11 rounded-full px-4 font-bold"
            disabled={step === 'pending'}
            onClick={async () => {
              setStep('pending');
              try {
                await onRemove();
              } catch {
                setStep('error');
              }
            }}
          >
            {step === 'error' ? 'Réessayer' : 'Retirer'}
          </Button>
        </div>
      )}
    </Row>
  );
}
