import type * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/** Un montant en euros, saisi en texte (« 1 200 », « 28,50 »), avec le signe € à droite. */
export function EurosInput({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <div className="relative">
      <Input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className={cn(
          'h-12 rounded-xl bg-card pr-9 text-base font-semibold tabular-nums md:text-base',
          className,
        )}
        {...props}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 font-bold text-muted-foreground"
      >
        €
      </span>
    </div>
  );
}
