import { nextStep, type GettingStartedStep } from '@afro/common';
import { Check } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { STEP_VIEWS } from '../lib/gettingStarted';

/**
 * La carte « Premiers pas » d'un compte neuf (maquette validée le 25/12/2026) : 4 étapes cochées toutes seules.
 * La prochaine chose à faire est mise en avant. Carte large : 2 × 2 ; étroite (téléphone, tablette avec le menu) : une liste.
 */
export function GettingStartedCard({
  title,
  steps,
  onDismiss,
}: {
  title: string;
  /** `undefined` pendant le chargement. */
  steps: GettingStartedStep[] | undefined;
  onDismiss: () => void;
}) {
  if (!steps) {
    return (
      <Skeleton
        className="h-96 rounded-[22px] md:h-72"
        role="status"
        aria-label="Chargement des premiers pas"
      />
    );
  }
  const done = steps.filter((step) => step.done).length;
  const next = nextStep(steps);

  return (
    <section
      aria-labelledby="getting-started-title"
      data-testid="getting-started"
      className="@container rounded-[22px] bg-card px-4 pt-3.5 pb-2 shadow-card md:px-6 md:py-5.5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h2
            id="getting-started-title"
            className="font-sans text-lg leading-snug font-black md:text-[21px]"
          >
            {title}
          </h2>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden
              className="h-2 w-[110px] overflow-hidden rounded-full bg-secondary md:w-[200px]"
            >
              <span
                className="block h-full rounded-full bg-success transition-[width] motion-reduce:transition-none"
                style={{ width: `${(done / steps.length) * 100}%` }}
              />
            </span>
            <span className="text-sm font-bold text-muted-foreground">
              {done} sur {steps.length}
              <span className="sr-only"> étapes faites</span>
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          className="min-h-11 shrink-0 px-2.5 font-extrabold text-primary"
          aria-label="Masquer les premiers pas"
          onClick={onDismiss}
        >
          Masquer
        </Button>
      </div>

      <ul className="mt-1.5 divide-y @2xl:mt-4 @2xl:grid @2xl:grid-cols-2 @2xl:gap-3 @2xl:divide-y-0">
        {steps.map((step) => (
          <Step key={step.id} step={step} isNext={step === next} />
        ))}
      </ul>
    </section>
  );
}

function Step({ step, isNext }: { step: GettingStartedStep; isNext: boolean }) {
  const { done, canAct } = step;
  const { title, text, icon, action } = STEP_VIEWS[step.id];
  const Icon = done ? Check : icon;
  return (
    <li
      className={cn(
        'flex items-center gap-3 py-3 @2xl:min-h-[74px] @2xl:rounded-2xl @2xl:border @2xl:px-4',
        isNext && '@2xl:border-cta',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-[34px] shrink-0 items-center justify-center rounded-full bg-muted text-primary',
          isNext && 'bg-accent text-foreground',
          done && 'bg-success text-white',
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'text-[15.5px] leading-snug font-extrabold',
            done && 'text-muted-foreground line-through',
          )}
        >
          {title}
          {done && <span className="sr-only"> (fait)</span>}
        </p>
        {!done && <p className="text-sm leading-snug text-muted-foreground">{text}</p>}
      </div>
      {!done && canAct && action && (
        <Button
          asChild
          variant={isNext ? 'cta' : 'outline'}
          className="h-11 shrink-0 rounded-full px-4 font-extrabold"
        >
          <Link to={action.to} aria-label={`${action.label} : ${title}`}>
            {action.label}
          </Link>
        </Button>
      )}
    </li>
  );
}
