import { formatPrice, type EventFinancesSummary } from '@afro/common';
import { Lock, Plus, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cn } from '@/lib/utils';
import { OPENED_FROM_PAGE, budgetStepHref } from '../../lib/eventDisplay';
import { BudgetRing } from '../BudgetRing';

/**
 * Le haut de l'onglet « Budget » : la jauge, ce qui reste, l'engagé, les devis reçus et ce qui est déjà payé.
 * Tous les montants viennent de `summarizeEventFinances`.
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
  const isPhone = useIsPhone();
  const { total, committed, quoted, remaining, paid, toPay, level } = summary;
  const over = remaining !== null && remaining < 0;
  return (
    <section
      aria-labelledby="budget-title"
      className="rounded-[20px] bg-card p-[18px] shadow-card sm:p-6"
    >
      <h2 id="budget-title" className="sr-only">
        Budget de l’événement
      </h2>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:flex-nowrap md:gap-x-7">
        <BudgetRing
          percent={summary.percent}
          level={level}
          committed={committed}
          total={total}
          quoted={quoted}
          size={isPhone ? 124 : 160}
          strokeWidth={isPhone ? 13 : 15}
        />
        <div className="contents md:flex md:min-w-0 md:flex-col md:gap-3">
          {remaining === null ? (
            <div className="min-w-0 flex-1 md:flex-none">
              <p className="font-sans text-lg leading-tight font-extrabold">Pas encore de budget</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Donne un montant pour savoir ce qu’il te reste.
              </p>
            </div>
          ) : (
            <p className={cn('min-w-0 flex-1 md:flex-none', over && 'text-destructive')}>
              <b className="block font-sans text-[28px] leading-none font-black tabular-nums md:text-4xl">
                {formatPrice(Math.abs(remaining))}
              </b>
              <span className={cn('mt-1.5 block font-bold', !over && 'text-muted-foreground')}>
                {over ? 'de dépassement' : 'encore disponibles'}
              </span>
            </p>
          )}
          {(committed > 0 || quoted > 0) && (
            <div className="flex w-full gap-7 md:w-auto">
              <Amount
                dot={
                  { ok: 'bg-success', warning: 'bg-title-accent', over: 'bg-destructive' }[level]
                }
                value={committed}
                label="engagés"
              />
              {quoted > 0 && (
                <Amount dot="bg-muted-foreground/60" value={quoted} label="en devis reçus" />
              )}
            </div>
          )}
          {total !== null && (
            <p className="flex w-full items-center gap-1.5 text-sm text-muted-foreground md:w-auto">
              <Lock className="size-3.5" aria-hidden />
              Budget total {formatPrice(total)} (privé)
            </p>
          )}
        </div>
      </div>

      {total === null && (
        <Button asChild variant="outline" className="mt-4 h-11 rounded-full px-5 max-md:w-full">
          <Link to={budgetStepHref(eventId)} state={OPENED_FROM_PAGE}>
            <Plus aria-hidden />
            Ajouter un budget
          </Link>
        </Button>
      )}

      {paid + toPay > 0 && (
        <div className="mt-4 border-t pt-4">
          <p className="flex justify-between gap-3 text-[15px]">
            <span>
              <b className="tabular-nums">{formatPrice(paid)}</b> déjà payés
            </span>
            <span>
              <b className="tabular-nums">{formatPrice(toPay)}</b> à payer
            </span>
          </p>
          <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-success"
              style={{ width: `${(paid / (paid + toPay)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {onSplit && (
        <div className="mt-4 border-t pt-4">
          <h3 className="font-sans text-base font-extrabold">Répartis ton budget, si tu veux</h3>
          <p className="mt-1.5 text-[15px] text-muted-foreground">
            Donne un montant à chaque poste pour repérer tout de suite celui qui dépasse. Tu peux
            aussi t’en passer : le total suffit.
          </p>
          <Button className="mt-3 h-11 rounded-full px-5 font-bold max-md:w-full" onClick={onSplit}>
            <SlidersHorizontal aria-hidden />
            Répartir mon budget
          </Button>
        </div>
      )}
    </section>
  );
}

function Amount({ dot, value, label }: { dot: string; value: number; label: string }) {
  return (
    <p className="flex gap-2">
      <span aria-hidden className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', dot)} />
      <span>
        <b className="block text-lg leading-snug font-extrabold tabular-nums">
          {formatPrice(value)}
        </b>
        <span className="text-sm text-muted-foreground">{label}</span>
      </span>
    </p>
  );
}
