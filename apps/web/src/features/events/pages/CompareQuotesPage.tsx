import {
  ApiError,
  groupEventQuotes,
  providerGroupId,
  quoteHighlights,
  summarizeEventFinances,
  toIsoDate,
  useCategories,
  useDeclineQuote,
  useEvent,
  useEventFinances,
  useQuoteRequests,
  useRemoveEventProvider,
  useSetEventProviderRetained,
  type Category,
  type EventDetails,
  type EventFinances,
  type QuoteRequestSummary,
} from '@afro/common';
import {
  ArrowLeft,
  CircleCheck,
  Clock,
  FileX,
  Hourglass,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { usePhonePageHeader } from '@/components/layout/usePhonePageHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatDayLong } from '@/lib/dates';
import { toast } from '@/stores/toasts';
import { AcceptQuotePanel } from '../components/compare/AcceptQuotePanel';
import { ComparePhone } from '../components/compare/ComparePhone';
import { CompareTable } from '../components/compare/CompareTable';
import { WarnOthersPanel } from '../components/compare/WarnOthersPanel';
import type { CompareColumn, CompareContext } from '../components/compare/compareRows';
import { compareTitle, joinNames, waitingLabel } from '../lib/compareDisplay';
import { plural } from '../lib/eventDisplay';

/**
 * Comparer les devis reçus d'un même métier (`/evenements/:eventId/comparer/:categorySlug`, maquette validée le
 * 25/12/2026) : un tableau sur ordinateur, deux devis face à face sur téléphone.
 */
export function CompareQuotesPage() {
  const { eventId = '', categorySlug = '' } = useParams();
  const details = useEvent(eventId);
  const requests = useQuoteRequests('client');
  const finances = useEventFinances(eventId);
  const categories = useCategories();
  const category = categories.data?.find((c) => c.slug === categorySlug && c.parentId);
  usePageMeta(category ? compareTitle(category) : 'Comparer les devis');

  const failed = details.error ?? requests.error ?? finances.error ?? categories.error;
  if (failed) {
    if (failed instanceof ApiError && failed.status === 404) return <NotFoundPage />;
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger tes devis. Réessaie dans un instant.
      </p>
    );
  }
  if (!details.data || !requests.data || !finances.data || !categories.data) {
    return <Skeleton className="h-[600px] rounded-3xl" role="status" aria-label="Chargement" />;
  }
  if (!category) return <NotFoundPage />;
  return (
    <CompareView
      details={details.data}
      requests={requests.data}
      finances={finances.data}
      categories={categories.data}
      category={category}
    />
  );
}

function CompareView({
  details,
  requests,
  finances,
  categories,
  category,
}: {
  details: EventDetails;
  requests: QuoteRequestSummary[];
  finances: EventFinances;
  categories: Category[];
  category: Category;
}) {
  const { event } = details;
  const navigate = useNavigate();
  const title = compareTitle(category);
  const backTo = `/evenements/${event.id}?onglet=prestataires`;
  const { isPhone, header, titleRef } = usePhonePageHeader({
    title,
    backTo,
    backLabel: 'Retour à l’événement',
  });
  const [accepting, setAccepting] = useState<CompareColumn | null>(null);
  // Le prestataire réservé pendant qu'on propose de prévenir les autres. `then` : où aller ensuite.
  const [warning, setWarning] = useState<{ bookedName: string; then?: string } | null>(null);
  const [declining, setDeclining] = useState<CompareColumn | null>(null);
  const [removing, setRemoving] = useState<CompareColumn | null>(null);
  const decline = useDeclineQuote(declining?.quote.id ?? '');
  const remove = useRemoveEventProvider(event.id);
  const retain = useSetEventProviderRetained(event.id);

  const { received, waiting, booked } = groupEventQuotes(details.providers, categories).find(
    (g) => g.category.id === category.id,
  ) ?? { received: [], waiting: [], booked: [] };
  // Le devis complet (lignes, acompte, conditions) est dans la demande liée.
  const columns = received.flatMap((entry): CompareColumn[] => {
    const summary = requests.find((r) => r.request.id === entry.link.quoteRequestId);
    return summary?.latestQuote
      ? [
          {
            entry,
            request: summary.request,
            quote: summary.latestQuote,
            conversationId: summary.conversationId,
            expired: entry.latestQuote.status === 'expired',
          },
        ]
      : [];
  });
  const expired = columns.filter((c) => c.expired);
  const valid = columns.filter((c) => !c.expired);

  const summary = summarizeEventFinances({ details, finances, categories });
  const groupId = providerGroupId([category.id], categories);
  const ctx: CompareContext = {
    today: toIsoDate(new Date()),
    event,
    summary,
    post: summary.posts.find((p) => p.groupId !== undefined && p.groupId === groupId),
    categories,
    ...quoteHighlights({ received }),
    isPhone,
    busy: retain.isPending,
    onRetain: ({ entry: { provider, status } }) =>
      retain.mutate(
        { providerId: provider.id, retained: status !== 'retained' },
        {
          onError: (error) =>
            toast({
              tone: 'info',
              title: 'Action impossible',
              description: errorText(error) ?? '',
            }),
        },
      ),
    onAccept: setAccepting,
    onDecline: setDeclining,
    onRemove: setRemoving,
  };

  /** Réservé : s'il reste d'autres devis à refuser, on le propose avant d'aller à la réservation. */
  function onAccepted({ entry, request }: CompareColumn) {
    const bookedName = entry.provider.displayName;
    const then = `/espace/demandes/${request.id}`;
    setAccepting(null);
    if (valid.some((c) => c.request.id !== request.id)) return setWarning({ bookedName, then });
    toast({ title: 'Réservation confirmée', description: `« ${bookedName} »` });
    void navigate(then);
  }

  return (
    <section aria-labelledby="compare-title" className="flex flex-col gap-5">
      {header}
      <header>
        {!isPhone && (
          <Link
            to={backTo}
            className="mb-1 flex min-h-11 w-fit items-center gap-1.5 text-[15px] font-extrabold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {event.name}
          </Link>
        )}
        <h1
          ref={titleRef}
          id="compare-title"
          className="text-[26px] leading-tight font-bold sm:text-[34px]"
        >
          {title}
        </h1>
        {columns.length > 0 && (
          <p className="mt-1.5 text-base text-muted-foreground">
            {plural(columns.length, 'devis reçu', 'devis reçus')} pour{' '}
            {plural(event.guestCount, 'invité')}, {formatDayLong(event.date)}{' '}
            {event.date.slice(0, 4)} à {event.city}
          </p>
        )}
      </header>

      {booked.length > 0 && !warning && (
        <Note icon={CircleCheck}>
          <strong>
            {joinNames(booked.map((e) => e.provider.displayName))}{' '}
            {booked.length > 1 ? 'sont réservés.' : 'est réservé.'}
          </strong>
          {valid.length > 0 && (
            <>
              {' '}
              <button
                type="button"
                className="font-extrabold text-primary underline underline-offset-4"
                onClick={() => setWarning({ bookedName: booked[0]!.provider.displayName })}
              >
                {valid.length > 1 ? 'Prévenir les autres' : 'Prévenir l’autre'}
              </button>
            </>
          )}
        </Note>
      )}

      {expired.length > 0 && (
        <Note icon={Clock}>
          <strong>
            {expired.length > 1
              ? `Les devis de ${joinNames(expired.map(nameOf))} ont expiré.`
              : `Le devis de ${nameOf(expired[0]!)} a expiré.`}
          </strong>{' '}
          {expired.length > 1
            ? 'Ils ne comptent plus dans ton budget. Tu peux en demander de nouveaux.'
            : 'Il ne compte plus dans ton budget. Tu peux en demander un nouveau.'}
        </Note>
      )}

      {columns.length === 0 ? (
        <EmptyState
          icon={FileX}
          title="Aucun devis à comparer"
          description="Les devis que tu reçois pour ce métier s’affichent ici, côte à côte."
        />
      ) : isPhone ? (
        <ComparePhone columns={columns} ctx={ctx} />
      ) : (
        <CompareTable columns={columns} ctx={ctx} />
      )}

      {waiting.length > 0 && (
        <Note icon={Hourglass}>
          <strong>{joinNames(waiting.map((e) => e.provider.displayName))}</strong>{' '}
          {waitingLabel(waiting.length)}
        </Note>
      )}

      {accepting && (
        <AcceptQuotePanel
          column={accepting}
          ctx={ctx}
          onClose={() => setAccepting(null)}
          onAccepted={() => onAccepted(accepting)}
        />
      )}
      {warning && valid.length > 0 && (
        <WarnOthersPanel
          bookedName={warning.bookedName}
          category={category}
          others={valid}
          onDone={() => {
            setWarning(null);
            if (warning.then) void navigate(warning.then);
          }}
        />
      )}
      <ConfirmDialog
        sheetOnPhone
        open={!!declining}
        onOpenChange={(open) => {
          if (!open) setDeclining(null);
          decline.reset();
        }}
        icon={FileX}
        title="Refuser ce devis ?"
        description={
          <>
            Le devis de{' '}
            <strong className="text-foreground">« {declining && nameOf(declining)} »</strong> ne
            sera plus dans ta comparaison.
          </>
        }
        note="Le prestataire en est informé dans la conversation, et peut te proposer une nouvelle version."
        confirmLabel="Refuser"
        pending={decline.isPending}
        error={errorText(decline.error)}
        onConfirm={() =>
          decline.mutate(undefined, {
            onSuccess: () => {
              setDeclining(null);
              toast({ title: 'Devis refusé' });
            },
          })
        }
      />
      <ConfirmDialog
        sheetOnPhone
        open={!!removing}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
          remove.reset();
        }}
        icon={Trash2}
        title="Retirer le prestataire ?"
        description={
          <>
            Veux-tu vraiment retirer{' '}
            <strong className="text-foreground">« {removing && nameOf(removing)} »</strong> de cet
            événement ?
          </>
        }
        note="Sa demande de devis reste dans « Mes demandes » et dans la messagerie, mais n’est plus suivie ici."
        confirmLabel="Retirer"
        pending={remove.isPending}
        error={errorText(remove.error)}
        onConfirm={() =>
          removing &&
          remove.mutate(removing.entry.provider.id, {
            onSuccess: () => {
              setRemoving(null);
              toast({ title: 'Prestataire retiré' });
            },
          })
        }
      />
    </section>
  );
}

const nameOf = (column: CompareColumn) => column.entry.provider.displayName;

const errorText = (error: Error | null) =>
  error && (error instanceof ApiError ? error.message : 'L’action a échoué. Réessaie.');

function Note({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-muted px-4 py-3.5 text-[15px] text-muted-foreground">
      <Icon className="mt-0.5 size-[18px] shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
