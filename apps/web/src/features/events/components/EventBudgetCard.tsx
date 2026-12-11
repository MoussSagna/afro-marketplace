import {
  EVENT_BUDGET_LABELS,
  computeEventBudget,
  eventBudgetLineState,
  formatPrice,
  type Category,
  type EventBudgetLineState,
  type EventDetails,
} from '@afro/common';
import { ChevronRight, Lock, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  OPENED_FROM_PAGE,
  TONE_CLASSES,
  budgetStepHref,
  type StatusTone,
} from '../lib/eventDisplay';
import { BudgetRing } from './BudgetRing';

const LINE_DISPLAY: Record<EventBudgetLineState, { label: string; tone: StatusTone }> = {
  committed: { label: 'Engagé', tone: 'success' },
  quoted: { label: 'Devis reçu', tone: 'warning' },
  waiting: { label: 'En attente', tone: 'neutral' },
};

/**
 * La carte « Budget de l'événement » : la jauge, le total (privé), l'engagé, le reste ou le dépassement,
 * et les devis reçus (pas encore engagés). `detailed` (onglet Budget) : le détail par prestataire.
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
  const { event, providers } = details;
  const budget = computeEventBudget(details);
  const lines = providers.flatMap((entry) => {
    const state = eventBudgetLineState(entry);
    return state ? [{ entry, state }] : [];
  });
  const range = event.budget && event.budget !== 'undecided' ? event.budget : null;

  return (
    <section
      aria-labelledby="budget-title"
      className="rounded-[20px] bg-card p-[18px] shadow-card sm:p-[22px]"
    >
      <h2 id="budget-title" className="font-sans text-lg font-extrabold">
        Budget de l’événement
      </h2>
      <div className="mt-3 flex items-center gap-[18px]">
        <BudgetRing
          percent={budget.percent}
          overBudget={budget.overBudget}
          committed={budget.committed}
          total={budget.total}
          size={136}
          strokeWidth={13}
        />
        <div className="flex min-w-0 flex-col gap-2.5">
          {budget.total === null ? (
            <div>
              <p className="font-sans text-lg leading-tight font-extrabold">Pas encore de budget</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Donne un montant pour suivre ce que tu engages.
              </p>
            </div>
          ) : (
            <div className="flex flex-col-reverse">
              <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                Budget total, privé
                <Lock className="size-3" aria-hidden />
              </span>
              <span className="font-sans text-[26px] leading-none font-extrabold text-primary tabular-nums">
                {formatPrice(budget.total)}
              </span>
            </div>
          )}
          <Amount
            dot="bg-primary"
            label="Engagé (devis acceptés)"
            value={formatPrice(budget.committed)}
          />
          {budget.remaining !== null &&
            (budget.overBudget ? (
              <Amount
                dot="bg-destructive"
                label="Dépassement"
                value={formatPrice(-budget.remaining)}
                danger
              />
            ) : (
              <Amount dot="bg-muted" label="Reste" value={formatPrice(budget.remaining)} />
            ))}
        </div>
      </div>
      {budget.pending > 0 && (
        <p className="mt-3 text-[13px] text-muted-foreground">
          Devis reçus :{' '}
          <b className="text-foreground tabular-nums">{formatPrice(budget.pending)}</b> (pas encore
          engagés)
        </p>
      )}

      {budget.total === null && (
        <Button asChild variant="outline" className="mt-4 h-11 w-full rounded-full">
          <Link to={budgetStepHref(event.id)} state={OPENED_FROM_PAGE}>
            <Plus aria-hidden />
            Ajouter un budget
          </Link>
        </Button>
      )}

      {detailed && (
        <div className="mt-4 border-t">
          {lines.length === 0 ? (
            <p className="py-3 text-sm text-muted-foreground">
              Pas encore de devis : demande-les à tes prestataires.
            </p>
          ) : (
            <ul aria-label="Détail par prestataire">
              {lines.map(({ entry, state }) => {
                const { label, tone } = LINE_DISPLAY[state];
                const category = categories.find((c) => c.id === entry.provider.categoryIds[0]);
                return (
                  <li
                    key={entry.link.id}
                    className="flex items-center gap-2.5 border-b py-3 text-sm"
                  >
                    <span className="min-w-0 flex-1">
                      <b className="block truncate">{entry.provider.displayName}</b>
                      {category && (
                        <span className="text-xs text-muted-foreground">{category.name}</span>
                      )}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap',
                        TONE_CLASSES[tone],
                      )}
                    >
                      {label}
                    </span>
                    <b className="w-20 text-right tabular-nums">
                      {entry.latestQuote ? formatPrice(entry.latestQuote.totalAmount) : '—'}
                    </b>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2.5 text-xs text-muted-foreground">
            Un devis accepté s’ajoute tout seul à « Engagé ».{' '}
            {range
              ? `Les prestataires ne voient que la fourchette ${EVENT_BUDGET_LABELS[range]}, jamais ton montant exact.`
              : 'Les prestataires ne voient pas de budget tant que tu n’en as pas donné.'}
          </p>
        </div>
      )}

      {!detailed && onShowDetail && (
        <button
          type="button"
          onClick={onShowDetail}
          className="mt-4 flex h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-muted text-[15px] font-bold hover:bg-secondary"
        >
          Voir le détail du budget
          <ChevronRight className="size-[18px]" aria-hidden />
        </button>
      )}
    </section>
  );
}

function Amount({
  dot,
  label,
  value,
  danger,
}: {
  dot: string;
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="flex gap-2">
      <span aria-hidden className={cn('mt-1.5 size-[9px] shrink-0 rounded-full', dot)} />
      <div className="flex flex-col-reverse">
        <span className={cn('text-xs', danger ? 'text-destructive' : 'text-muted-foreground')}>
          {label}
        </span>
        <span className={cn('text-base font-bold tabular-nums', danger && 'text-destructive')}>
          {value}
        </span>
      </div>
    </div>
  );
}
