import {
  budgetPostName,
  formatPrice,
  projectQuote,
  type Category,
  type EventFinancesSummary,
} from '@afro/common';
import { ArrowRight, FileText } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';
import { formatPercent } from '../../lib/eventDisplay';

/** « Si tu l'acceptes » : ce qu'un devis reçu changerait dans le budget. Plusieurs devis : on choisit lequel. */
export function QuoteEffectCard({
  summary,
  categories,
}: {
  summary: EventFinancesSummary;
  categories: Category[];
}) {
  const quotes = summary.posts.flatMap((post) => post.quotes.map((quote) => ({ post, quote })));
  const [chosen, setChosen] = useState('');
  // Le devis choisi peut disparaître (accepté, retiré) : on revient au premier.
  const current = quotes.find((q) => q.quote.quoteRequestId === chosen) ?? quotes[0];
  if (!current) return null;

  const { post, quote } = current;
  const effect = projectQuote(summary, post, quote.amount);
  const postName = budgetPostName(post, categories);
  return (
    <section
      aria-labelledby="quote-effect-title"
      className="flex flex-col gap-4 rounded-[20px] bg-card p-[18px] shadow-card sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
        >
          <FileText className="size-5" />
        </span>
        <div className="min-w-0">
          <h2
            id="quote-effect-title"
            className="font-sans text-base leading-tight font-extrabold [overflow-wrap:anywhere]"
          >
            Devis de {quote.providerName}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {postName} · {formatPrice(quote.amount)}
          </p>
        </div>
      </div>

      {quotes.length > 1 && (
        <NativeSelect
          aria-label="Devis à regarder"
          className="h-11 rounded-xl text-base md:text-base"
          value={quote.quoteRequestId}
          onChange={(event) => setChosen(event.target.value)}
        >
          {quotes.map(({ quote: option }) => (
            <option key={option.quoteRequestId} value={option.quoteRequestId}>
              {option.providerName} · {formatPrice(option.amount)}
            </option>
          ))}
        </NativeSelect>
      )}

      <div aria-live="polite" className="rounded-2xl bg-muted p-3.5 text-[15px]">
        <h3 className="font-sans text-[15px] font-extrabold">Si tu l’acceptes</h3>
        <dl className="mt-2 flex flex-col gap-2">
          <Effect
            label="Budget engagé"
            tone={effect.level === 'over' ? 'bad' : undefined}
            value={
              effect.percent === null || summary.percent === null ? (
                formatPrice(effect.committed)
              ) : (
                <>
                  {summary.percent}
                  <span aria-hidden> → </span>
                  <span className="sr-only"> % puis </span>
                  {formatPercent(effect.percent)}
                </>
              )
            }
          />
          {effect.remaining !== null && (
            <Effect
              label={effect.remaining < 0 ? 'Tu dépasseras de' : 'Il te restera'}
              tone={effect.remaining < 0 ? 'bad' : undefined}
              value={formatPrice(Math.abs(effect.remaining))}
            />
          )}
          {effect.postMargin !== null && (
            <Effect
              label={`Poste ${postName}`}
              tone={effect.postMargin < 0 ? 'bad' : 'good'}
              value={
                effect.postMargin === 0
                  ? 'Pile le montant prévu'
                  : `${formatPrice(Math.abs(effect.postMargin))} ${effect.postMargin < 0 ? 'de trop' : 'de marge'}`
              }
            />
          )}
        </dl>
      </div>

      <Button asChild size="lg" className="h-12 rounded-full text-base font-bold">
        <Link to={`/espace/demandes/${quote.quoteRequestId}`}>
          <ArrowRight aria-hidden />
          Voir le devis
        </Link>
      </Button>
    </section>
  );
}

function Effect({
  label,
  value,
  tone,
}: {
  label: string;
  value: ReactNode;
  tone?: 'good' | 'bad';
}) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd
        className={cn(
          'shrink-0 text-right font-extrabold tabular-nums',
          tone === 'good' && 'text-success',
          tone === 'bad' && 'text-destructive',
        )}
      >
        {value}
      </dd>
    </div>
  );
}
