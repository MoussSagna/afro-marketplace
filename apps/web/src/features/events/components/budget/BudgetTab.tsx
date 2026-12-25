import {
  budgetPostName,
  formatPrice,
  initialBudgetSplit,
  summarizeEventFinances,
  useAddEventExpense,
  useAddEventPayment,
  useCategories,
  useDeleteEventExpense,
  useDeleteEventPayment,
  useEventFinances,
  useSaveEventBudgetPosts,
  useUpdateEventExpense,
  type BudgetLine,
  type Category,
  type EventDetails,
  type EventExpense,
  type EventFinances,
} from '@afro/common';
import { BadgeCheck, Lock, Pencil, Plus, Trash2, Wallet, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { toast } from '@/stores/toasts';
import { BudgetPanel } from './BudgetPanel';
import { BudgetPostsCard } from './BudgetPostsCard';
import { BudgetSplitForm } from './BudgetSplitForm';
import { BudgetSummaryCard } from './BudgetSummaryCard';
import { CancelledCard, DueCard } from './DueCard';
import { ExpenseForm } from './ExpenseForm';
import { LinePayments } from './LinePayments';
import { OverBudgetAlert } from './OverBudgetAlert';
import { QuoteEffectCard } from './QuoteEffectCard';

/**
 * L'onglet « Budget » de « Mon événement » (maquette validée le 25/12/2026) : ce qui reste, les postes, les
 * dépenses ajoutées à la main. Les règles sont dans `rules/eventFinances.ts` (@afro/common).
 */
export function BudgetTab({ details }: { details: EventDetails }) {
  const finances = useEventFinances(details.event.id);
  const categories = useCategories();

  if (finances.isPending || categories.isPending) {
    return (
      <div role="status" aria-label="Chargement du budget" className="flex flex-col gap-5">
        <Skeleton className="h-56 rounded-[20px]" />
        <Skeleton className="h-80 rounded-[20px]" />
      </div>
    );
  }
  if (finances.isError || categories.isError) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-destructive">
        Impossible de charger ton budget. Réessaie dans un instant.
      </p>
    );
  }
  return <BudgetView details={details} finances={finances.data} categories={categories.data} />;
}

/** La fenêtre ouverte. `expense` absent : on ajoute une dépense. `line` : une dépense et ses paiements. */
type Panel =
  | { kind: 'split' }
  | { kind: 'expense'; expense?: EventExpense }
  | { kind: 'line'; id: string }
  | null;

function BudgetView({
  details,
  finances,
  categories,
}: {
  details: EventDetails;
  finances: EventFinances;
  categories: Category[];
}) {
  const { event } = details;
  const isPhone = useIsPhone();
  const summary = summarizeEventFinances({ details, finances, categories });
  const [panel, setPanel] = useState<Panel>(null);
  const [deleting, setDeleting] = useState<EventExpense | null>(null);
  const savePosts = useSaveEventBudgetPosts(event.id);
  const addExpense = useAddEventExpense(event.id);
  const updateExpense = useUpdateEventExpense(event.id);
  const deleteExpense = useDeleteEventExpense(event.id);
  const addPayment = useAddEventPayment(event.id);
  const deletePayment = useDeleteEventPayment(event.id);

  const close = () => setPanel(null);
  const openSplit = () => setPanel({ kind: 'split' });
  const planned = summary.posts.some((p) => p.planned !== null);
  const started = summary.committed > 0 || summary.quoted > 0;
  // Un seul bouton « Répartir » : dans la carte du haut tant que rien n'est réparti, puis dans « Par poste ».
  const inviteToSplit = summary.total !== null && !planned;
  // Relue à chaque rendu : la fenêtre reste ouverte et suit le paiement que l'on vient de noter.
  const linePost =
    panel?.kind === 'line'
      ? summary.posts.find((p) => p.lines.some((l) => l.id === panel.id))
      : undefined;
  const line =
    panel?.kind === 'line'
      ? [...(linePost?.lines ?? []), ...summary.cancelled].find((l) => l.id === panel.id)
      : undefined;
  const openLine = ({ id }: BudgetLine) => setPanel({ kind: 'line', id });
  const editing = panel?.kind === 'expense' ? panel.expense : undefined;

  // Téléphone : juste sous le résumé ; ordinateur : dans la colonne de droite.
  const quoteEffect = <QuoteEffectCard summary={summary} categories={categories} />;
  const addButton = (
    <Button
      variant="cta"
      size="lg"
      className="h-12 w-full rounded-full text-base"
      onClick={() => setPanel({ kind: 'expense' })}
    >
      <Plus aria-hidden />
      Ajouter une dépense
    </Button>
  );

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-5">
        <OverBudgetAlert summary={summary} eventId={event.id} categories={categories} />
        <BudgetSummaryCard
          summary={summary}
          eventId={event.id}
          onSplit={inviteToSplit ? openSplit : undefined}
        />
        {isPhone && quoteEffect}
        <BudgetPostsCard
          summary={summary}
          categories={categories}
          onSplit={inviteToSplit ? undefined : openSplit}
          onOpenLine={openLine}
        />
      </div>
      <aside className="flex flex-col gap-5 lg:sticky lg:top-24">
        {!isPhone && addButton}
        {!isPhone && quoteEffect}
        {!started && <HowItFills />}
        {summary.due.length > 0 && <DueCard due={summary.due} onOpenLine={openLine} />}
        {summary.cancelled.length > 0 && (
          <CancelledCard lines={summary.cancelled} onOpenLine={openLine} />
        )}
        <p className="flex gap-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
          Les prestataires ne voient jamais ces montants. Seule ta fourchette de budget part avec
          une demande de devis.
        </p>
      </aside>

      {/* Téléphone : l'action reste sous le pouce, comme sur les autres onglets (`EventDetailsPage`). */}
      {isPhone &&
        createPortal(
          <div
            data-phone-action-bar
            className="fixed inset-x-0 bottom-0 z-30 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
          >
            {addButton}
          </div>,
          document.body,
        )}

      <BudgetPanel
        open={panel?.kind === 'split'}
        onOpenChange={(open) => !open && close()}
        title="Répartir mon budget"
        description="Rien d’obligatoire : laisse vide ce que tu ne sais pas encore."
      >
        <BudgetSplitForm
          initial={initialBudgetSplit(summary, event.desiredGroups, categories)}
          total={summary.total}
          categories={categories}
          onCancel={close}
          onSubmit={async (input) => {
            await savePosts.mutateAsync(input);
            close();
            toast({ title: 'Budget réparti' });
          }}
        />
      </BudgetPanel>

      <BudgetPanel
        open={panel?.kind === 'expense'}
        onOpenChange={(open) => !open && close()}
        title={editing ? 'Modifier la dépense' : 'Ajouter une dépense'}
        description="Tout ce que tu payes en dehors de Wenzee."
      >
        <ExpenseForm
          expense={editing}
          posts={finances.posts}
          categories={categories}
          onCancel={close}
          onDelete={
            editing &&
            (() => {
              close();
              deleteExpense.reset();
              setDeleting(editing);
            })
          }
          onSubmit={async ({ paid, ...input }) => {
            if (editing) await updateExpense.mutateAsync({ expenseId: editing.id, input });
            else await addExpense.mutateAsync({ ...input, paid });
            close();
            toast({
              title: editing ? 'Dépense modifiée' : 'Dépense ajoutée',
              description: `${input.label} : ${formatPrice(input.amount)}`,
            });
          }}
        />
      </BudgetPanel>

      <BudgetPanel
        open={!!line}
        onOpenChange={(open) => !open && close()}
        title={line?.label ?? ''}
        description={
          linePost
            ? `${budgetPostName(linePost, categories)} · ${line?.source === 'manual' ? 'ajoutée par toi' : 'devis accepté'}`
            : 'Réservation annulée'
        }
      >
        {line && (
          <LinePayments
            key={line.id}
            line={line}
            cancelled={!linePost}
            onEdit={
              line.source === 'manual'
                ? () =>
                    setPanel({
                      kind: 'expense',
                      expense: finances.expenses.find((e) => e.id === line.id),
                    })
                : undefined
            }
            onAdd={async (input) => {
              await addPayment.mutateAsync(input);
              toast({
                title: 'Paiement noté',
                description: `${line.label} : ${formatPrice(input.amount)}`,
              });
            }}
            onRemove={async (paymentId) => {
              await deletePayment.mutateAsync(paymentId);
              toast({ title: 'Paiement retiré' });
            }}
          />
        )}
      </BudgetPanel>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        sheetOnPhone
        icon={Trash2}
        title="Supprimer la dépense ?"
        description={
          <>
            <strong className="text-foreground">« {deleting?.label} »</strong> ne comptera plus dans
            ton budget.
          </>
        }
        note={
          deleting && deleting.payments.length > 0
            ? 'Les paiements notés sur cette dépense sont supprimés aussi.'
            : undefined
        }
        confirmLabel="Supprimer"
        pending={deleteExpense.isPending}
        error={deleteExpense.isError ? 'La suppression a échoué. Réessaie.' : null}
        onConfirm={() =>
          deleting &&
          deleteExpense.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              toast({ title: 'Dépense supprimée' });
            },
          })
        }
      />
    </div>
  );
}

/** Au départ, quand rien n'est encore engagé : les trois façons dont le budget se remplit. */
function HowItFills() {
  const steps: { icon: LucideIcon; text: ReactNode }[] = [
    {
      icon: BadgeCheck,
      text: (
        <>
          Un <b>devis accepté</b> sur Wenzee s’ajoute tout seul.
        </>
      ),
    },
    {
      icon: Pencil,
      text: (
        <>
          <b>Le reste</b> (salle, alliances, robe), tu l’ajoutes à la main.
        </>
      ),
    },
    {
      icon: Wallet,
      text: (
        <>
          Tu notes ce que tu as <b>déjà payé</b>.
        </>
      ),
    },
  ];
  return (
    <section aria-labelledby="how-title" className="rounded-[20px] bg-card p-5 shadow-card">
      <h2 id="how-title" className="font-sans text-lg font-extrabold">
        Comment ça se remplit
      </h2>
      <ul className="mt-3.5 flex flex-col gap-3.5">
        {steps.map(({ icon: Icon, text }, index) => (
          <li key={index} className="flex items-center gap-3 text-[15px]">
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
            >
              <Icon className="size-5" />
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
