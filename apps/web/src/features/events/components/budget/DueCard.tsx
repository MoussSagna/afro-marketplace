import { formatPrice, type BudgetLine, type EventFinancesSummary } from '@afro/common';
import type { ReactNode } from 'react';
import { formatDayMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { dueDisplay } from '../../lib/budgetDisplay';
import { todayInParis } from '../../lib/eventDisplay';

/** « À payer » : les acomptes, puis les sommes datées, puis le reste. Une ligne ouvre sa dépense. */
export function DueCard({
  due,
  onOpenLine,
}: {
  due: EventFinancesSummary['due'];
  onOpenLine(line: BudgetLine): void;
}) {
  const today = todayInParis();
  return (
    <SideCard
      id="due-title"
      title="À payer"
      note="Tu payes tes prestataires directement. Ici, tu notes ce qui est réglé."
    >
      {due.map((item) => {
        const { title, late } = dueDisplay(item.line, item, today);
        const when =
          item.kind === 'deposit' ? 'Acompte' : item.on ? formatDayMonth(item.on) : 'Sans date';
        return (
          <SideRow
            key={`${item.line.id}-${item.kind}`}
            badge={when}
            late={late}
            hint={item.kind === 'deposit' ? '' : title}
            label={item.line.label}
            amount={item.amount}
            onClick={() => onOpenLine(item.line)}
          />
        );
      })}
    </SideCard>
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
  return (
    <SideCard
      id="cancelled-title"
      title="Payé, puis annulé"
      note="Une fois remboursé, ouvre la ligne et retire le paiement."
    >
      {lines.map((line) => (
        <SideRow
          key={line.id}
          badge="Annulée"
          label={line.label}
          amount={line.paid}
          onClick={() => onOpenLine(line)}
        />
      ))}
    </SideCard>
  );
}

function SideCard({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-[20px] bg-card p-[18px] shadow-card sm:p-5">
      <h2 id={id} className="font-sans text-lg font-extrabold">
        {title}
      </h2>
      <ul className="mt-2 flex flex-col">{children}</ul>
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
    </section>
  );
}

function SideRow({
  badge,
  late = false,
  hint = '',
  label,
  amount,
  onClick,
}: {
  badge: string;
  late?: boolean;
  /** Lu par les lecteurs d'écran : l'écran montre déjà la date. */
  hint?: string;
  label: string;
  amount: number;
  onClick(): void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-12 w-full items-center gap-3 rounded-lg py-1.5 text-left text-[15px] outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span
          className={cn(
            'min-w-20 shrink-0 rounded-[10px] px-2 py-1.5 text-center text-sm font-extrabold',
            late ? 'bg-red-50 text-destructive' : 'bg-muted text-primary',
          )}
        >
          {badge}
        </span>
        <span className="min-w-0 flex-1 leading-tight font-bold [overflow-wrap:anywhere]">
          {label}
          {late && <span className="block text-sm text-destructive">En retard</span>}
          {hint && <span className="sr-only">, {hint}</span>}
        </span>
        <b className="shrink-0 tabular-nums">{formatPrice(amount)}</b>
      </button>
    </li>
  );
}
