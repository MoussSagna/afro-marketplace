import type { CompareColumn } from '@afro/common';
import { VerifiedIcon } from '../VerifiedIcon';
import { cn } from '@/lib/utils';
import { QuoteHead, compareRows, type CompareContext } from './compareRows';

const ROW_HEAD =
  'sticky left-0 z-10 w-[200px] border-r bg-card p-5 text-left align-top font-normal lg:w-[230px]';

/** Tablette et ordinateur : un vrai tableau, un devis par colonne. Il défile de côté s'il déborde. */
export function CompareTable({ columns, ctx }: { columns: CompareColumn[]; ctx: CompareContext }) {
  const cell = (column: CompareColumn) =>
    cn('p-5 text-left align-top font-normal not-last:border-r', column.expired && 'bg-background');
  return (
    <div
      role="region"
      aria-label="Tableau des devis"
      // Au clavier, on fait défiler un tableau plus large que l'écran.
      tabIndex={0}
      // `relative` : sinon les textes `sr-only` (en position absolue) sortent du cadre et élargissent la page.
      className="relative overflow-x-auto rounded-3xl bg-card shadow-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <table
        // Colonnes égales (`table-fixed`), jamais plus étroites que 250 px : au-delà, le tableau défile.
        style={{ minWidth: 200 + columns.length * 250 }}
        className="w-full table-fixed border-separate border-spacing-0 text-base [&_tr:not(:first-child)>*]:border-t"
      >
        <thead>
          <tr>
            <th scope="col" className={cn(ROW_HEAD, 'align-bottom')}>
              <span className="font-bold text-muted-foreground">Du moins cher au plus cher</span>
            </th>
            {columns.map((column) => {
              const { provider } = column.entry;
              return (
                <th key={provider.id} scope="col" className={cell(column)}>
                  <div className="flex items-center gap-3">
                    <img
                      src={provider.coverUrl}
                      alt=""
                      className="size-[60px] shrink-0 rounded-[14px] bg-muted object-cover"
                    />
                    <div className="min-w-0">
                      <p className="leading-snug font-extrabold [overflow-wrap:anywhere]">
                        {provider.displayName}
                        {provider.isProVerified && <VerifiedIcon className="ml-1.5 align-[-4px]" />}
                      </p>
                      <p className="text-[15px] text-muted-foreground">{provider.city}</p>
                    </div>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          <tr className="[&>*]:border-t-0!">
            <th scope="row" className={ROW_HEAD}>
              <span className="font-extrabold">Prix total</span>
            </th>
            {columns.map((column) => (
              <td key={column.entry.provider.id} className={cn(cell(column), 'pt-0')}>
                <QuoteHead column={column} ctx={ctx} />
              </td>
            ))}
          </tr>
          {compareRows(columns, ctx).map(({ id, title, hint, cell: content }) => (
            <tr key={id}>
              <th scope="row" className={cn(ROW_HEAD, 'border-t')}>
                <span className="font-extrabold">{title}</span>
                {hint && <span className="block text-[15px] text-muted-foreground">{hint}</span>}
              </th>
              {columns.map((column) => (
                <td key={column.entry.provider.id} className={cn(cell(column), 'border-t')}>
                  {content(column)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
