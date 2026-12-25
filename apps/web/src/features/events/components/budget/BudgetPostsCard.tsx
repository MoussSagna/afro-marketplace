import {
  budgetPostName,
  formatPrice,
  type BudgetLine,
  type BudgetPost,
  type BudgetQuote,
  type Category,
  type EventFinancesSummary,
} from '@afro/common';
import { BadgeCheck, ChevronDown, ChevronRight, Pencil, SlidersHorizontal } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { budgetPostBar, budgetPostHint } from '../../lib/budgetDisplay';
import { TONE_CLASSES, type StatusTone } from '../../lib/eventDisplay';
import { BudgetPostIcon } from './BudgetPostIcon';

/** « Par poste » : pour chaque poste, l'engagé sur le prévu, et ses dépenses et devis en dépliant la ligne. */
export function BudgetPostsCard({
  summary,
  categories,
  onSplit,
  onEditExpense,
}: {
  summary: EventFinancesSummary;
  categories: Category[];
  /** Absent : la carte du haut propose déjà de répartir. */
  onSplit?(): void;
  onEditExpense(expenseId: string): void;
}) {
  const { posts, unallocated } = summary;
  return (
    <section aria-labelledby="posts-title" className="rounded-[20px] bg-card shadow-card">
      <div className="flex min-h-[68px] items-center justify-between gap-3 px-[18px] py-3 sm:px-6">
        <h2 id="posts-title" className="font-sans text-lg font-extrabold">
          Par poste
        </h2>
        {onSplit && (
          <Button
            variant="outline"
            className="h-11 rounded-full px-4 text-[15px] font-bold"
            onClick={onSplit}
          >
            <SlidersHorizontal aria-hidden />
            Répartir
          </Button>
        )}
      </div>
      <ul aria-label="Postes du budget">
        {posts.map((post) => (
          <PostRow
            key={post.key}
            post={post}
            categories={categories}
            onEditExpense={onEditExpense}
          />
        ))}
      </ul>
      {unallocated !== null && posts.some((p) => p.planned !== null) && (
        <p
          className={cn(
            'flex justify-between gap-3 border-t px-[18px] py-4 text-[15px] sm:px-6',
            unallocated < 0 ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {unallocated < 0 ? 'Réparti en trop' : 'Pas encore réparti'}
          <b className={cn('tabular-nums', unallocated >= 0 && 'text-foreground')}>
            {formatPrice(Math.abs(unallocated))}
          </b>
        </p>
      )}
    </section>
  );
}

function PostRow({
  post,
  categories,
  onEditExpense,
}: {
  post: BudgetPost;
  categories: Category[];
  onEditExpense(expenseId: string): void;
}) {
  const contentId = useId();
  // Déplié d'office s'il y a quelque chose à regarder : un devis à étudier, ou un dépassement.
  const worthALook = post.quotes.length > 0 || post.over;
  const [toggled, setToggled] = useState<boolean | null>(null);
  const expandable = post.lines.length + post.quotes.length > 0;
  const open = expandable && (toggled ?? worthALook);
  const hint = budgetPostHint(post);
  const bar = budgetPostBar(post);
  const name = budgetPostName(post, categories);

  const header = (
    <>
      <BudgetPostIcon post={post} categories={categories} />
      <span className="min-w-0 flex-1">
        <b className="block leading-tight">{name}</b>
        {hint && (
          <span
            className={cn(
              'mt-0.5 block text-sm',
              post.over ? 'font-extrabold text-destructive' : 'text-muted-foreground',
            )}
          >
            {hint}
          </span>
        )}
      </span>
      {post.planned === null && post.committed === 0 ? (
        <span className="text-sm text-muted-foreground">Pas de montant</span>
      ) : (
        <span className="shrink-0 text-right">
          <b className={cn('block leading-tight tabular-nums', post.over && 'text-destructive')}>
            {formatPrice(post.committed)}
          </b>
          {post.planned !== null && (
            <span className="text-sm text-muted-foreground tabular-nums">
              sur {formatPrice(post.planned)}
            </span>
          )}
        </span>
      )}
    </>
  );
  const rowClass = 'flex min-h-11 w-full items-center gap-3 text-left';

  return (
    <li data-testid="budget-post" className="border-t px-[18px] py-3 sm:px-6">
      {expandable ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setToggled(!open)}
          className={cn(
            rowClass,
            'rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
          )}
        >
          {header}
          <ChevronDown
            aria-hidden
            className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')}
          />
        </button>
      ) : (
        <div className={rowClass}>{header}</div>
      )}
      {bar && (
        <div aria-hidden className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={post.over ? 'bg-destructive' : 'bg-success'}
            style={{ width: `${bar.committed}%` }}
          />
          {/* Devis reçus : hachurés, ce n'est pas encore une dépense. */}
          <div
            className="text-muted-foreground/60"
            style={{
              width: `${bar.quoted}%`,
              backgroundImage:
                'repeating-linear-gradient(-45deg, currentColor 0 4px, transparent 4px 8px)',
            }}
          />
        </div>
      )}
      <ul
        id={contentId}
        hidden={!open}
        aria-label={`Dépenses et devis : ${name}`}
        className="mt-2.5 divide-y border-t"
      >
        {post.quotes.map((quote) => (
          <QuoteLine key={quote.quoteRequestId} quote={quote} />
        ))}
        {post.lines.map((line) => (
          <ExpenseLine key={line.id} line={line} onEdit={() => onEditExpense(line.id)} />
        ))}
      </ul>
    </li>
  );
}

const LINE_CLASS =
  'flex min-h-14 w-full items-center gap-3 rounded-lg py-2 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

function LineContent({
  title,
  hint,
  badge,
  amount,
}: {
  title: string;
  hint: ReactNode;
  badge?: { label: string; tone: StatusTone };
  amount: number;
}) {
  return (
    <>
      <span className="min-w-0 flex-1">
        <b className="block text-[15px] leading-tight [overflow-wrap:anywhere]">{title}</b>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          {hint}
        </span>
      </span>
      <span className="flex shrink-0 flex-col-reverse items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
        {badge && (
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap',
              TONE_CLASSES[badge.tone],
            )}
          >
            {badge.label}
          </span>
        )}
        <b className="text-[15px] tabular-nums sm:min-w-16 sm:text-right">{formatPrice(amount)}</b>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </>
  );
}

/** Un devis reçu : il mène à la demande, où l'on peut l'accepter. */
function QuoteLine({ quote }: { quote: BudgetQuote }) {
  return (
    <li>
      <Link to={`/espace/demandes/${quote.quoteRequestId}`} className={LINE_CLASS}>
        <LineContent
          title={quote.providerName}
          hint="Pas encore compté dans ton budget"
          badge={{ label: 'Devis reçu', tone: 'warning' }}
          amount={quote.amount}
        />
      </Link>
    </li>
  );
}

/** Une dépense : ajoutée à la main, elle se modifie ; issue d'un devis accepté, elle mène à la demande. */
function ExpenseLine({ line, onEdit }: { line: BudgetLine; onEdit(): void }) {
  const badge =
    line.remaining === 0
      ? ({ label: 'Payé', tone: 'success' } as const)
      : line.paid > 0
        ? ({ label: `Reste ${formatPrice(line.remaining)}`, tone: 'neutral' } as const)
        : undefined;
  const content = (hint: ReactNode) => (
    <LineContent title={line.label} hint={hint} badge={badge} amount={line.amount} />
  );
  return (
    <li>
      {line.source === 'manual' ? (
        <button type="button" onClick={onEdit} className={LINE_CLASS}>
          {content(
            <>
              <Pencil className="size-3.5 shrink-0" aria-hidden />
              Ajoutée par toi
            </>,
          )}
        </button>
      ) : (
        <Link to={`/espace/demandes/${line.quoteRequestId}`} className={LINE_CLASS}>
          {content(
            <>
              <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
              Devis accepté
            </>,
          )}
        </Link>
      )}
    </li>
  );
}
