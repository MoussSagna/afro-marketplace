import {
  CANCELLATION_POLICIES,
  QUOTE_EXPIRING_DAYS,
  cancellationDeadlines,
  computeDepositAmount,
  formatPrice,
  projectQuote,
  quoteDaysLeft,
  useProvider,
  useProviderReviews,
  type BudgetPost,
  type Category,
  type EventFinancesSummary,
  type Quote,
  type QuoteRequest,
  type ReceivedQuoteEntry,
} from '@afro/common';
import { Check, Clock, Hourglass, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Rating } from '@/components/Rating';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AcceptQuoteDialog } from '@/features/quotes/components/AcceptQuoteDialog';
import { formatDayMonth, formatDayMonthYear } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { daysLeftLabel, postBudgetTitle, refundLabel } from '../../lib/compareDisplay';
import { TONE_CLASSES, formatPercent, plural } from '../../lib/eventDisplay';

/** Un devis à comparer : une colonne. */
export interface CompareColumn {
  entry: ReceivedQuoteEntry;
  request: QuoteRequest;
  quote: Quote;
  conversationId: string;
  expired: boolean;
}

/** Ce que les lignes ont en commun. */
export interface CompareContext {
  /** Le jour, comme le serveur le compte (UTC). */
  today: string;
  event: { date: string; guestCount: number };
  summary: EventFinancesSummary;
  /** Le poste du budget de ce métier ; absent si aucun montant n'y est rangé. */
  post?: BudgetPost;
  categories: Category[];
  cheapestId?: string;
  bestRatedId?: string;
  isPhone: boolean;
  busy: boolean;
  onRetain(column: CompareColumn): void;
  onAccepted(column: CompareColumn): void;
  onDecline(column: CompareColumn): void;
  onRemove(column: CompareColumn): void;
}

const Muted = ({ children }: { children: ReactNode }) => (
  <p className="mt-0.5 text-[15px] text-muted-foreground">{children}</p>
);

const Pill = ({ className, children }: { className: string; children: ReactNode }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13.5px] font-extrabold [&_svg]:size-3.5',
      className,
    )}
  >
    {children}
  </span>
);

const ExpiredPill = () => (
  <Pill className={TONE_CLASSES.closed}>
    <Clock aria-hidden />
    Expiré
  </Pill>
);

/** Le total, le prix par invité, les pastilles et « Retenir » : la tête de chaque colonne. */
export function QuoteHead({ column, ctx }: { column: CompareColumn; ctx: CompareContext }) {
  const { entry, quote, request, expired } = column;
  const { provider, status } = entry;
  const guests = request.guestCount ?? ctx.event.guestCount;
  const retained = status === 'retained';
  // L'événement a changé depuis la demande : le prix ne correspond plus tout à fait.
  const outdated = guests !== ctx.event.guestCount || request.eventDate !== ctx.event.date;
  const pills = (
    <div className="flex min-h-[30px] flex-wrap gap-1.5">
      {expired && <ExpiredPill />}
      {ctx.cheapestId === provider.id && (
        <Pill className={TONE_CLASSES.success}>Le moins cher</Pill>
      )}
      {ctx.bestRatedId === provider.id && (
        <Pill className={TONE_CLASSES.success}>Le mieux noté</Pill>
      )}
    </div>
  );
  return (
    <div className="flex flex-col items-start gap-2.5">
      {!ctx.isPhone && pills}
      <div>
        <p
          className={cn(
            'text-[26px] leading-tight font-black tabular-nums md:text-[30px]',
            expired && 'text-muted-foreground',
          )}
        >
          {formatPrice(quote.totalAmount)}
        </p>
        <Muted>{formatPrice(Math.round(quote.totalAmount / guests))} par invité</Muted>
        {outdated && (
          <p className="mt-1 text-sm font-bold text-warning">
            Devis fait pour {plural(guests, 'invité')}, le {formatDayMonthYear(request.eventDate)}
          </p>
        )}
      </div>
      {ctx.isPhone && pills}
      {!expired && (
        <Button
          variant="outline"
          aria-pressed={retained}
          disabled={ctx.busy}
          onClick={() => ctx.onRetain(column)}
          className={cn(
            'h-11 rounded-full px-4 font-bold max-md:w-full',
            retained && 'border-success bg-success-muted text-success hover:bg-success-muted',
          )}
        >
          <Check aria-hidden />
          {retained ? 'Retenu' : 'Retenir'}{' '}
          <span className="sr-only">: {provider.displayName}</span>
        </Button>
      )}
    </div>
  );
}

function BudgetCell({ column, ctx }: { column: CompareColumn; ctx: CompareContext }) {
  if (column.expired) return <Muted>Devis expiré, non compté</Muted>;
  const { postMargin, remaining } = projectQuote(
    ctx.summary,
    ctx.post ?? { planned: null, committed: 0 },
    column.quote.totalAmount,
  );
  return (
    <>
      {postMargin !== null && (
        <p className={cn('font-extrabold', postMargin < 0 ? 'text-destructive' : 'text-success')}>
          {postMargin === 0
            ? 'Pile le montant prévu'
            : `${formatPrice(Math.abs(postMargin))} ${postMargin < 0 ? 'de trop' : 'de marge'}`}
        </p>
      )}
      {remaining === null ? (
        postMargin === null && <Muted>Pas de budget indiqué</Muted>
      ) : remaining < 0 ? (
        <p className="mt-0.5 text-[15px] font-bold text-destructive">
          Tu dépasseras ton budget total de {formatPrice(-remaining)}
        </p>
      ) : (
        <Muted>Il te restera {formatPrice(remaining)} sur ton budget total</Muted>
      )}
    </>
  );
}

function LinesCell({ column: { quote }, ctx }: { column: CompareColumn; ctx: CompareContext }) {
  return (
    <ul className="flex flex-col gap-2.5 md:gap-0 md:divide-y">
      {quote.lines.map(({ id, label, quantity, unitPrice }) => {
        const amount = (
          <span className="font-extrabold tabular-nums">{formatPrice(quantity * unitPrice)}</span>
        );
        return (
          <li key={id} className="md:py-2.5 md:first:pt-0 md:last:pb-0">
            <div className="flex justify-between gap-3">
              <span className="min-w-0 font-bold [overflow-wrap:anywhere]">{label}</span>
              {!ctx.isPhone && amount}
            </div>
            <Muted>
              {ctx.isPhone
                ? formatPrice(quantity * unitPrice)
                : quantity === 1
                  ? 'Forfait'
                  : `${quantity} × ${formatPrice(unitPrice)}`}
            </Muted>
          </li>
        );
      })}
    </ul>
  );
}

function ReviewsCell({ provider }: ReceivedQuoteEntry) {
  const latest = useProviderReviews(provider.id).data?.find((r) => r.comment);
  if (provider.ratingCount === 0) return <Muted>Pas encore d’avis</Muted>;
  return (
    <div className="flex flex-col items-start gap-1">
      <Rating value={provider.ratingAverage} count={provider.ratingCount} variant="compact" />
      {latest && (
        <>
          <p className="line-clamp-4 text-[15px] [overflow-wrap:anywhere]">« {latest.comment} »</p>
          <Muted>
            {latest.author.firstName} {latest.author.lastNameInitial}
          </Muted>
        </>
      )}
      <Link
        to={`/prestataires/${provider.slug}?onglet=avis`}
        className="flex min-h-11 items-center text-[15px] font-extrabold text-primary underline underline-offset-4"
      >
        {provider.ratingCount > 1 ? `Lire les ${provider.ratingCount} avis` : 'Lire l’avis'}{' '}
        <span className="sr-only">sur {provider.displayName}</span>
      </Link>
    </div>
  );
}

function CancellationCell({ column, today }: { column: CompareColumn; today: string }) {
  const { data, isError } = useProvider(column.entry.provider.slug);
  if (isError) return <Muted>Conditions indisponibles pour l’instant</Muted>;
  if (!data) return <Skeleton className="h-12 w-full" />;
  const policy = data.profile.cancellationPolicy;
  return (
    <>
      <p className="font-extrabold">{CANCELLATION_POLICIES[policy].label}</p>
      <Muted>{refundLabel(cancellationDeadlines(policy, column.request.eventDate, today))}</Muted>
    </>
  );
}

function ValidityCell({
  column: { quote, expired },
  ctx,
}: {
  column: CompareColumn;
  ctx: CompareContext;
}) {
  const day = formatDayMonth(quote.validUntil);
  if (expired) {
    return (
      <>
        <ExpiredPill />
        <Muted>valable jusqu’au {day}</Muted>
      </>
    );
  }
  const left = quoteDaysLeft(quote.validUntil, ctx.today);
  return (
    <>
      <p className="font-extrabold">Jusqu’au {day}</p>
      {left <= QUOTE_EXPIRING_DAYS ? (
        <p className="mt-1.5">
          <Pill className={TONE_CLASSES.warning}>
            <Hourglass aria-hidden />
            {left === 0 ? 'Dernier jour' : `Plus que ${plural(left, 'jour')}`}
          </Pill>
        </p>
      ) : (
        <Muted>{daysLeftLabel(quote.validUntil, ctx.today)}</Muted>
      )}
    </>
  );
}

const ACTION = 'h-12 w-full rounded-full px-3 text-base font-bold';

function ChoiceCell({ column, ctx }: { column: CompareColumn; ctx: CompareContext }) {
  const { entry, quote, conversationId, expired } = column;
  const { displayName, slug } = entry.provider;
  const profile = useProvider(slug).data?.profile;
  const { isPhone } = ctx;
  const conversation = `/espace/messages/${conversationId}`;
  if (expired) {
    return (
      <div className="flex flex-col gap-2.5">
        <Button asChild className={ACTION}>
          <Link to={conversation}>
            <MessageCircle aria-hidden />
            {isPhone ? 'Le relancer' : 'Demander un nouveau devis'}{' '}
            <span className="sr-only">: {displayName}</span>
          </Link>
        </Button>
        <Button
          variant="ghost"
          className={cn(ACTION, 'text-primary')}
          onClick={() => ctx.onRemove(column)}
        >
          Retirer <span className="sr-only">{displayName}</span>
        </Button>
      </div>
    );
  }
  const accept = (
    <Button variant="cta" className={ACTION} disabled={!profile}>
      {isPhone ? 'Accepter' : 'Accepter ce devis'} <span className="sr-only">: {displayName}</span>
    </Button>
  );
  return (
    <div className="flex flex-col gap-2.5">
      {profile ? (
        <AcceptQuoteDialog
          quote={quote}
          cancellationPolicy={profile.cancellationPolicy}
          trigger={accept}
          title={`Accepter le devis de ${displayName}`}
          onAccepted={() => ctx.onAccepted(column)}
        />
      ) : (
        accept
      )}
      <Button asChild variant="outline" className={ACTION}>
        <Link to={conversation}>
          <MessageCircle aria-hidden />
          {isPhone ? 'Message' : 'Poser une question'}{' '}
          <span className="sr-only">à {displayName}</span>
        </Link>
      </Button>
      <Button
        variant="ghost"
        className={cn(ACTION, 'text-primary')}
        onClick={() => ctx.onDecline(column)}
      >
        Refuser <span className="sr-only">le devis de {displayName}</span>
      </Button>
    </div>
  );
}

export interface CompareRow {
  id: string;
  title: string;
  /** Une précision sous le titre (ordinateur) ou à côté (téléphone). */
  hint?: string;
  cell(column: CompareColumn): ReactNode;
}

/** Les lignes du comparateur, les mêmes sur ordinateur et sur téléphone. */
export function compareRows(columns: CompareColumn[], ctx: CompareContext): CompareRow[] {
  const planned = ctx.post?.planned ?? null;
  return [
    {
      id: 'budget',
      title: ctx.post ? postBudgetTitle(ctx.post, ctx.categories) : 'Budget',
      hint: planned === null ? undefined : `${formatPrice(planned)} prévus`,
      cell: (column) => <BudgetCell column={column} ctx={ctx} />,
    },
    {
      id: 'prestations',
      title: 'Prestations incluses',
      hint: ctx.isPhone ? undefined : 'Telles que le prestataire les a écrites',
      cell: (column) => <LinesCell column={column} ctx={ctx} />,
    },
    // Personne n'a rien précisé : la ligne n'apprend rien.
    ...(columns.some((c) => c.quote.conditions)
      ? [
          {
            id: 'precisions',
            title: 'Précisions',
            cell: ({ quote }: CompareColumn) =>
              quote.conditions ? (
                <p className="text-[15px] [overflow-wrap:anywhere] whitespace-pre-line">
                  {quote.conditions}
                </p>
              ) : (
                <Muted>Rien de précisé</Muted>
              ),
          },
        ]
      : []),
    { id: 'avis', title: 'Avis', cell: ({ entry }) => <ReviewsCell {...entry} /> },
    {
      id: 'acompte',
      title: 'Acompte',
      cell: ({ quote }) => {
        const deposit = computeDepositAmount(quote.totalAmount, quote.depositRate);
        return deposit === 0 ? (
          <p className="font-extrabold">Pas d’acompte</p>
        ) : (
          <>
            <p className="font-extrabold tabular-nums">{formatPrice(deposit)}</p>
            <Muted>
              {formatPercent(quote.depositRate)} à la réservation
              {deposit < quote.totalAmount && `, puis ${formatPrice(quote.totalAmount - deposit)}`}
            </Muted>
          </>
        );
      },
    },
    {
      id: 'annulation',
      title: 'Si tu annules',
      cell: (column) => <CancellationCell column={column} today={ctx.today} />,
    },
    {
      id: 'validite',
      title: 'Validité du devis',
      cell: (column) => <ValidityCell column={column} ctx={ctx} />,
    },
    {
      id: 'choix',
      title: 'Ton choix',
      cell: (column) => <ChoiceCell column={column} ctx={ctx} />,
    },
  ];
}
