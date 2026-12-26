import {
  formatPrice,
  initialBudgetSplit,
  summarizeEventFinances,
  useAddEventExpense,
  useCategories,
  useDeleteEventExpense,
  useEventFinances,
  useSaveEventBudgetPosts,
  useUpdateEventExpense,
  type AddEventExpenseInput,
  type BudgetLine,
  type Category,
  type EventDetails,
  type EventExpense,
  type EventFinances,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { BadgeCheck, Lock, Pencil, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { QueryState } from '@/components/QueryState';
import { Button, Card, Heading, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';
import { requestHref } from '../../requests/requestHref';
import { BudgetPostsCard } from './BudgetPostsCard';
import { BudgetSplitForm } from './BudgetSplitForm';
import { BudgetSummaryCard } from './BudgetSummaryCard';
import { ExpenseForm } from './ExpenseForm';

/**
 * L'onglet « Budget » de « Mon événement », comme sur le site : ce qui reste, les postes, les dépenses ajoutées à
 * la main. Les règles sont dans `rules/eventFinances.ts` (@afro/common). `adding` vient de l'écran : le bouton
 * « Ajouter une dépense » est dans sa barre du bas.
 */
export function BudgetTab({
  details,
  adding,
  onAddingChange,
}: {
  details: EventDetails;
  adding: boolean;
  onAddingChange(adding: boolean): void;
}) {
  const { t } = useTranslation();
  const finances = useEventFinances(details.event.id);
  const categories = useCategories();
  const queries = [finances, categories];
  return (
    <QueryState
      isPending={queries.some((q) => q.isPending)}
      // Un budget déjà affiché reste à l'écran si son rechargement échoue.
      isError={queries.some((q) => q.isError && !q.data)}
      onRetry={() => queries.forEach((q) => void q.refetch())}
      loadingLabel={t('events.budgetTab.loading')}
    >
      {finances.data && categories.data ? (
        <BudgetView
          details={details}
          finances={finances.data}
          categories={categories.data}
          adding={adding}
          onAddingChange={onAddingChange}
        />
      ) : null}
    </QueryState>
  );
}

/** Le panneau ouvert : répartir, modifier une dépense, ou confirmer sa suppression (l'ajout vient de l'écran). */
type Panel = { kind: 'split' } | { kind: 'edit' | 'delete'; expense: EventExpense } | null;

function BudgetView({
  details,
  finances,
  categories,
  adding,
  onAddingChange,
}: {
  details: EventDetails;
  finances: EventFinances;
  categories: Category[];
  adding: boolean;
  onAddingChange(adding: boolean): void;
}) {
  const { event } = details;
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const router = useRouter();
  const colors = useThemeColors();
  const summary = summarizeEventFinances({ details, finances, categories });
  const [panel, setPanel] = useState<Panel>(null);
  const savePosts = useSaveEventBudgetPosts(event.id);
  const addExpense = useAddEventExpense(event.id);
  const updateExpense = useUpdateEventExpense(event.id);

  const openSplit = () => setPanel({ kind: 'split' });
  // Un seul bouton « Répartir » : dans la carte du haut tant que rien n'est réparti, puis dans « Par poste ».
  const inviteToSplit = summary.total !== null && !summary.posts.some((p) => p.planned !== null);
  const editing = panel?.kind === 'edit' ? panel.expense : undefined;

  function close() {
    setPanel(null);
    onAddingChange(false);
  }

  function openLine(line: BudgetLine) {
    const expense = finances.expenses.find((e) => e.id === line.id);
    if (expense) setPanel({ kind: 'edit', expense });
    // Une réservation : son montant est figé, on montre le devis accepté.
    else if (line.quoteRequestId) router.push(requestHref(line.quoteRequestId));
  }

  async function saveExpense({ paid, ...input }: AddEventExpenseInput) {
    if (editing) await updateExpense.mutateAsync({ expenseId: editing.id, input });
    else await addExpense.mutateAsync({ ...input, paid });
    close();
    toast({
      title: t(editing ? 'events.budgetTab.expenseSaved' : 'events.budgetTab.expenseAdded'),
      description: t('events.budgetTab.expenseToast', {
        label: input.label,
        amount: formatPrice(input.amount, locale),
      }),
    });
  }

  const title =
    panel?.kind === 'split'
      ? t('events.budgetTab.split')
      : panel?.kind === 'delete'
        ? t('events.budgetTab.deleteTitle')
        : t(editing ? 'events.budgetTab.editExpense' : 'events.budgetTab.addExpense');

  return (
    <View className="gap-5">
      <BudgetSummaryCard
        summary={summary}
        eventId={event.id}
        onSplit={inviteToSplit ? openSplit : undefined}
      />
      <BudgetPostsCard
        summary={summary}
        categories={categories}
        onSplit={inviteToSplit ? undefined : openSplit}
        onOpenLine={openLine}
      />
      {summary.committed === 0 && summary.quoted === 0 ? <HowItFills /> : null}
      <View className="flex-row gap-3 rounded-2xl bg-muted p-4">
        <Lock size={16} color={colors['muted-foreground']} />
        <Text size="sm" tone="muted" className="flex-1">
          {t('events.budgetTab.private')}
        </Text>
      </View>

      <BottomSheet
        visible={adding || panel !== null}
        onClose={close}
        title={title}
        closeLabel={t('common.close')}
      >
        {panel?.kind === 'split' ? (
          <BudgetSplitForm
            initial={initialBudgetSplit(summary, event.desiredGroups, categories)}
            total={summary.total}
            categories={categories}
            onSubmit={async (input) => {
              await savePosts.mutateAsync(input);
              close();
              toast({ title: t('events.budgetTab.splitSaved') });
            }}
          />
        ) : panel?.kind === 'delete' ? (
          <DeleteExpense
            eventId={event.id}
            expense={panel.expense}
            onCancel={() => setPanel({ kind: 'edit', expense: panel.expense })}
            onDeleted={close}
          />
        ) : (
          <ExpenseForm
            expense={editing}
            posts={finances.posts}
            categories={categories}
            onSubmit={saveExpense}
            onDelete={() => editing && setPanel({ kind: 'delete', expense: editing })}
          />
        )}
      </BottomSheet>
    </View>
  );
}

/** La confirmation avant de supprimer, dans le même panneau (comme pour un invité). */
function DeleteExpense({
  eventId,
  expense,
  onCancel,
  onDeleted,
}: {
  eventId: string;
  expense: EventExpense;
  onCancel(): void;
  onDeleted(): void;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const remove = useDeleteEventExpense(eventId);

  async function confirm() {
    try {
      await remove.mutateAsync(expense.id);
    } catch {
      return; // L'erreur s'affiche dans le panneau (`remove.error`).
    }
    onDeleted();
    toast({ title: t('events.budgetTab.deleted') });
  }

  return (
    <>
      <Text>{t('events.budgetTab.deleteMessage', { label: expense.label })}</Text>
      {expense.payments.length > 0 ? (
        <View className="rounded-xl bg-warning-muted p-3">
          <Text size="sm" className="text-warning">
            {t('events.budgetTab.deleteNote')}
          </Text>
        </View>
      ) : null}
      <FormAlert message={remove.isError ? apiError(remove.error) : null} />
      <View className="flex-row gap-3">
        <Button
          variant="outline"
          size="md"
          className="flex-1"
          disabled={remove.isPending}
          onPress={onCancel}
        >
          {t('common.cancel')}
        </Button>
        <Button
          variant="destructive"
          size="md"
          className="flex-1"
          loading={remove.isPending}
          onPress={() => void confirm()}
        >
          {t('events.budgetTab.deleteConfirm')}
        </Button>
      </View>
    </>
  );
}

const HOW_STEPS = [
  { icon: BadgeCheck, text: 'events.budgetTab.howQuote' },
  { icon: Pencil, text: 'events.budgetTab.howManual' },
  { icon: Wallet, text: 'events.budgetTab.howPaid' },
] as const;

/** Au départ, quand rien n'est encore engagé : les trois façons dont le budget se remplit. */
function HowItFills() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Card className="gap-3.5 p-4">
      <Heading level={2}>{t('events.budgetTab.howTitle')}</Heading>
      {HOW_STEPS.map(({ icon: Icon, text }) => (
        <View key={text} className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-muted">
            <Icon size={20} color={colors.primary} />
          </View>
          <Text size="sm" className="flex-1">
            {t(text)}
          </Text>
        </View>
      ))}
    </Card>
  );
}
