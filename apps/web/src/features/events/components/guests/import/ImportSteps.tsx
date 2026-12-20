import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STEPS, type Step } from './ImportShared';

/** Les 4 étapes de l'import, en haut de la fenêtre (cachées sur téléphone). */
export function Steps({ current }: { current: Step }) {
  return (
    <ol
      aria-label="Étapes de l’import"
      className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 max-md:hidden"
    >
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className="flex items-center gap-2 text-sm font-extrabold"
          >
            {index > 0 && <span aria-hidden className="h-px w-8 bg-border sm:w-12" />}
            <span
              aria-hidden
              className={cn(
                'flex size-7 items-center justify-center rounded-full border text-xs',
                done && 'border-success bg-success text-white',
                active && 'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
              )}
            >
              {done ? <Check className="size-4" /> : index + 1}
            </span>
            <span className={cn(!active && !done && 'text-muted-foreground')}>
              {label}
              {done && <span className="sr-only"> (fait)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
