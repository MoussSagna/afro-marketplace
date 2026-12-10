import { ArrowLeft, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EVENT_STEP_LABELS, RECAP_STEP, stepText } from '../../lib/eventSteps';

/*
 * Ce qui entoure les étapes du parcours : l'en-tête du téléphone (retour, « Étape x sur 5 », croix)
 * et la colonne des étapes de l'ordinateur. La barre de progression sert aux deux.
 */

export function ProgressBar({ step, className }: { step: number; className?: string }) {
  const value = Math.min(step, RECAP_STEP);
  return (
    <div
      role="progressbar"
      aria-label="Progression"
      aria-valuemin={1}
      aria-valuemax={RECAP_STEP}
      aria-valuenow={value}
      aria-valuetext={stepText(step)}
      className={cn('h-1.5 overflow-hidden rounded-full bg-border', className)}
    >
      <div
        className="h-full rounded-full bg-cta transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${(value / RECAP_STEP) * 100}%` }}
      />
    </div>
  );
}

/** Téléphone : flèche retour (cachée à l'étape 1), « Étape x sur 5 », croix pour quitter. */
export function PhoneFlowHeader({
  step,
  onBack,
  onQuit,
}: {
  step: number;
  onBack(): void;
  onQuit(): void;
}) {
  const iconButton =
    'flex size-11 items-center justify-center rounded-full text-foreground active:bg-muted';
  return (
    <div className="shrink-0 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="flex items-center gap-1 px-3 pb-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Étape précédente"
          className={cn(iconButton, step === 1 && 'invisible')}
          tabIndex={step === 1 ? -1 : undefined}
          aria-hidden={step === 1 || undefined}
        >
          <ArrowLeft className="size-6" strokeWidth={2.2} aria-hidden />
        </button>
        <p className="flex-1 text-center text-[13px] font-extrabold text-muted-foreground">
          {stepText(step)}
        </p>
        <button type="button" onClick={onQuit} aria-label="Quitter" className={iconButton}>
          <X className="size-[22px]" strokeWidth={2.2} aria-hidden />
        </button>
      </div>
      <ProgressBar step={step} className="mx-5" />
    </div>
  );
}

/**
 * Ordinateur : la liste des étapes, un rond numéroté (coché une fois faite) et, sous chaque étape faite,
 * la réponse donnée. Une étape faite (ou atteignable) se rouvre d'un clic.
 */
export function StepsSidebar({
  step,
  title,
  summaries,
  reachable,
  onGo,
  onQuit,
  quitLabel,
}: {
  step: number;
  title: string;
  summaries: string[];
  reachable(step: number): boolean;
  onGo(step: number): void;
  onQuit(): void;
  quitLabel: string;
}) {
  const items = [...EVENT_STEP_LABELS, 'Récapitulatif'];
  return (
    <nav aria-label="Étapes" className="w-[320px] shrink-0 border-r px-6 py-8">
      <p className="mx-3 mb-3.5 text-[13px] font-extrabold tracking-[0.06em] text-muted-foreground uppercase">
        {title}
      </p>
      <ol className="flex flex-col gap-0.5">
        {items.map((label, index) => {
          const n = index + 1;
          const current = n === step;
          const done = n < step;
          const canGo = !current && reachable(n);
          const summary = done ? summaries[index] : '';
          return (
            <li key={label}>
              <button
                type="button"
                disabled={!canGo}
                aria-current={current ? 'step' : undefined}
                onClick={() => onGo(n)}
                className={cn(
                  'flex min-h-14 w-full items-center gap-3.5 rounded-[14px] px-3 py-2.5 text-left transition-colors',
                  current && 'bg-cta/10',
                  canGo && 'hover:bg-muted',
                  !canGo && !current && 'cursor-default',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-[30px] shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-extrabold',
                    current && 'border-primary bg-primary text-primary-foreground',
                    done && 'border-cta bg-cta text-cta-foreground',
                    !current && !done && 'border-border bg-card text-muted-foreground',
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3.2} /> : n}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      'block text-[15px]',
                      current ? 'font-extrabold' : 'font-bold',
                      !current && !done && 'text-muted-foreground',
                    )}
                  >
                    {label}
                    {done && <span className="sr-only"> (faite)</span>}
                  </span>
                  {summary && (
                    <span className="block max-w-[220px] truncate text-[13px] text-muted-foreground">
                      {summary}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={onQuit}
        className="mx-3 mt-4 min-h-11 text-sm font-bold text-muted-foreground hover:text-foreground"
      >
        {quitLabel}
      </button>
    </nav>
  );
}
