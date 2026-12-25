import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { QuoteHead, compareRows, type CompareColumn, type CompareContext } from './compareRows';

const idOf = (column: CompareColumn) => column.entry.provider.id;

/** Téléphone : deux devis face à face, choisis dans deux listes qui restent sous l'en-tête. */
export function ComparePhone({ columns, ctx }: { columns: CompareColumn[]; ctx: CompareContext }) {
  const [picked, setPicked] = useState<[left?: string, right?: string]>([]);
  // Un devis choisi peut disparaître (refusé, retiré) : le premier disponible prend sa place.
  const left =
    columns.find((c) => idOf(c) === picked[0]) ?? columns.find((c) => idOf(c) !== picked[1]);
  const right =
    columns.find((c) => idOf(c) === picked[1] && c !== left) ?? columns.find((c) => c !== left);
  const pair = [left, right].filter((c) => c !== undefined);

  /** Choisir le devis déjà affiché à côté échange les deux colonnes. */
  function pick(side: 0 | 1, id: string) {
    const current = [left && idOf(left), right && idOf(right)] as const;
    const other = current[1 - side] === id ? current[side] : current[1 - side];
    setPicked(side === 0 ? [id, other] : [other, id]);
  }

  /** Une ligne : une cellule par devis, avec le nom du prestataire pour les lecteurs d'écran. */
  const cells = (content: (column: CompareColumn) => ReactNode) => (
    <div className={cn('grid gap-4', pair.length > 1 && 'grid-cols-2')}>
      {pair.map((column) => (
        <div key={idOf(column)} className="min-w-0">
          <h3 className="sr-only">{column.entry.provider.displayName}</h3>
          {content(column)}
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {columns.length > 2 && (
        <p className="text-base text-muted-foreground">
          Choisis les deux devis à mettre face à face.
        </p>
      )}
      <div className="sticky top-[calc(64px+env(safe-area-inset-top))] z-20 -mx-4 bg-background/95 px-8 py-2 backdrop-blur-md">
        <div className={cn('grid gap-4', pair.length > 1 && 'grid-cols-2')}>
          {pair.map((column, side) => (
            <div
              key={side}
              className={cn(
                'relative flex min-h-[54px] items-center gap-2 rounded-xl border bg-card px-3 py-1.5 has-[select:focus-visible]:ring-[3px] has-[select:focus-visible]:ring-ring',
              )}
            >
              <span
                aria-hidden
                className="line-clamp-2 min-w-0 flex-1 text-[15px] leading-tight font-extrabold"
              >
                {column.entry.provider.displayName}
              </span>
              {columns.length > 2 && (
                <>
                  <ChevronDown className="size-4 shrink-0" aria-hidden />
                  {/* La vraie liste, invisible, posée par-dessus : elle couperait les noms longs. */}
                  <select
                    aria-label={side === 0 ? 'Premier devis' : 'Deuxième devis'}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    value={idOf(column)}
                    onChange={(event) => pick(side as 0 | 1, event.target.value)}
                  >
                    {columns.map((option) => (
                      <option key={idOf(option)} value={idOf(option)}>
                        {option.entry.provider.displayName}
                        {option.expired ? ' (expiré)' : ''}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <section aria-label="Prix total" className="rounded-[20px] bg-card p-4 shadow-card">
        {cells((column) => (
          <QuoteHead column={column} ctx={ctx} />
        ))}
      </section>
      <div className="divide-y rounded-[20px] bg-card shadow-card">
        {compareRows(columns, ctx).map(({ id, title, hint, cell }) => (
          <section key={id} aria-labelledby={`compare-row-${id}`} className="p-4">
            <h2
              id={`compare-row-${id}`}
              className={cn(
                'mb-2 font-sans text-[15px] font-extrabold text-primary',
                id === 'choix' && 'sr-only',
              )}
            >
              {title}
              {hint && ` · ${hint}`}
            </h2>
            {cells(cell)}
          </section>
        ))}
      </div>
    </div>
  );
}
