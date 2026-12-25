import {
  ApiError,
  expenseFormSchema,
  expensePostOptions,
  initialExpenseForm,
  type AddEventExpenseInput,
  type Category,
  type EventBudgetPost,
  type EventExpense,
  type ExpenseFormValues,
  type ExpensePaid,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';
import { todayInParis } from '../../lib/eventDisplay';
import { EurosInput } from './EurosInput';

const LABEL = 'text-[15px] font-extrabold';
const FIELD = 'h-12 rounded-xl bg-card text-base md:text-base';

const PAID_CHOICES: { value: ExpensePaid; label: string }[] = [
  { value: 'none', label: 'Rien' },
  { value: 'part', label: 'Un acompte' },
  { value: 'full', label: 'Tout' },
];

/**
 * Une dépense faite en dehors de Wenzee (salle, alliances…). À l'ajout, on dit aussi ce qui est déjà payé ;
 * en modification, les paiements déjà notés ne changent pas.
 */
export function ExpenseForm({
  expense,
  posts,
  categories,
  onSubmit,
  onCancel,
  onDelete,
}: {
  /** La dépense modifiée (absente : ajout). */
  expense?: EventExpense;
  posts: readonly EventBudgetPost[];
  categories: Category[];
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: AddEventExpenseInput): Promise<unknown>;
  onCancel(): void;
  onDelete?(): void;
}) {
  const form = useForm<ExpenseFormValues, unknown, AddEventExpenseInput>({
    resolver: zodResolver(expenseFormSchema(todayInParis())),
    defaultValues: initialExpenseForm(expense),
  });
  const paid = useWatch({ control: form.control, name: 'paid' });
  const { isSubmitting, errors } = form.formState;

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'amount_below_paid') {
        form.setError('amount', { message: error.message }, { shouldFocus: true });
        return;
      }
      form.setError('root', {
        message:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'La dépense n’a pas pu être enregistrée. Vérifie ta connexion et réessaie.',
      });
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField
          control={form.control}
          name="label"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>C’est pour quoi ?</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex. Location de la salle"
                  autoComplete="off"
                  aria-required
                  className={FIELD}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Montant</FormLabel>
                <FormControl>
                  <EurosInput aria-required {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="post"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Poste</FormLabel>
                <FormControl>
                  <NativeSelect className={FIELD} {...field}>
                    {expensePostOptions(categories, posts).map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </NativeSelect>
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {!expense && (
          <FormField
            control={form.control}
            name="paid"
            render={({ field }) => (
              <FormItem>
                <p id="expense-paid" className={LABEL}>
                  Déjà payé
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby="expense-paid"
                  className="grid grid-cols-3 gap-2"
                >
                  {PAID_CHOICES.map(({ value, label }) => (
                    <label
                      key={value}
                      className={cn(
                        'flex h-12 cursor-pointer items-center justify-center rounded-xl border bg-card px-1 text-[15px] font-extrabold has-focus-visible:ring-[3px] has-focus-visible:ring-ring',
                        field.value === value &&
                          'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
                      )}
                    >
                      <input
                        type="radio"
                        name={field.name}
                        value={value}
                        checked={field.value === value}
                        onChange={() => field.onChange(value)}
                        className="sr-only"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </FormItem>
            )}
          />
        )}

        {paid !== 'full' && (
          <div className="grid grid-cols-2 items-start gap-3">
            {paid === 'part' && (
              <FormField
                control={form.control}
                name="paidAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={LABEL}>Acompte versé</FormLabel>
                    <FormControl>
                      <EurosInput aria-required {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="dueOn"
              render={({ field }) => (
                <FormItem className={cn(paid !== 'part' && 'col-span-2')}>
                  <FormLabel className={LABEL}>
                    {paid === 'part' || expense ? 'Reste à payer le' : 'À payer le'}
                    {/* À côté de l'acompte, il n'y a pas la place sur téléphone. */}
                    {paid !== 'part' && (
                      <small className="font-semibold text-muted-foreground">(facultatif)</small>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Input type="date" className={FIELD} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {errors.root && (
          <p
            role="alert"
            className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
          >
            {errors.root.message}
          </p>
        )}

        <div className="mt-1 flex items-center gap-2.5 md:justify-end">
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="mr-auto h-12 rounded-full px-3 font-bold text-destructive hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2 aria-hidden />
              Supprimer
            </Button>
          )}
          {!onDelete && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12 rounded-full px-5 font-bold"
              onClick={onCancel}
            >
              Annuler
            </Button>
          )}
          <Button
            type="submit"
            variant="cta"
            size="lg"
            className="h-12 rounded-full text-base max-md:flex-1 has-[>svg]:px-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : expense ? (
              <Check aria-hidden />
            ) : (
              <Plus aria-hidden />
            )}
            {expense ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
