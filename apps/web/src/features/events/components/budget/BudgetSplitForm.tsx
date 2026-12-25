import {
  ApiError,
  budgetSplitFormSchema,
  canAddBudgetPost,
  emptyBudgetSplitRow,
  formatPrice,
  unallocatedOf,
  type BudgetSplitFormValues,
  type Category,
  type SaveEventBudgetPostsInput,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2, Plus, X } from 'lucide-react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { BudgetPostIcon } from './BudgetPostIcon';
import { EurosInput } from './EurosInput';

/**
 * « Répartir mon budget » : un montant par poste, tous facultatifs. Ce qui reste à répartir suit la saisie.
 * On peut ajouter ses propres postes ; un poste retiré envoie ses dépenses dans « Autre ».
 */
export function BudgetSplitForm({
  initial,
  total,
  categories,
  onSubmit,
  onCancel,
}: {
  initial: BudgetSplitFormValues;
  total: number | null;
  categories: Category[];
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: SaveEventBudgetPostsInput): Promise<unknown>;
  onCancel(): void;
}) {
  const form = useForm<BudgetSplitFormValues, unknown, SaveEventBudgetPostsInput>({
    resolver: zodResolver(budgetSplitFormSchema(categories)),
    defaultValues: initial,
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'rows' });
  const rows = useWatch({ control: form.control, name: 'rows' });
  const { planned, unallocated } = unallocatedOf(total, rows);
  const tooMuch = unallocated !== null && unallocated < 0;
  const { isSubmitting, errors } = form.formState;

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'La répartition n’a pas pu être enregistrée. Vérifie ta connexion et réessaie.',
      });
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <ul className="flex flex-col gap-2.5">
          {fields.map((row, index) => {
            const name = rows[index]?.name || 'ce poste';
            return (
              <li key={row.id} className="flex items-start gap-2.5">
                <BudgetPostIcon post={row} categories={categories} className="mt-0.5" />
                {row.kind === 'custom' ? (
                  <FormField
                    control={form.control}
                    name={`rows.${index}.name`}
                    render={({ field }) => (
                      <FormItem className="min-w-0 flex-1">
                        <FormControl>
                          <Input
                            aria-label="Nom du poste"
                            placeholder="Nom du poste"
                            autoComplete="off"
                            className="h-12 rounded-xl bg-card text-base font-bold md:text-base"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <span className="flex min-h-12 min-w-0 flex-1 items-center leading-tight font-bold">
                    {row.name}
                  </span>
                )}
                <FormField
                  control={form.control}
                  name={`rows.${index}.planned`}
                  render={({ field }) => (
                    <FormItem className="w-[116px] shrink-0 md:w-[132px]">
                      <FormControl>
                        <EurosInput
                          aria-label={`Montant prévu pour ${name}`}
                          className="text-right"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {row.removable && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Retirer ${name}`}
                    className="-mx-1.5 mt-0.5 size-11 shrink-0 rounded-full text-muted-foreground"
                    onClick={() => remove(index)}
                  >
                    <X aria-hidden />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>

        {canAddBudgetPost(fields) && (
          <Button
            type="button"
            variant="ghost"
            className="h-11 self-start rounded-full px-3 text-[15px] font-extrabold text-primary"
            onClick={() => append(emptyBudgetSplitRow, { focusName: `rows.${fields.length}.name` })}
          >
            <Plus aria-hidden />
            Ajouter un poste
          </Button>
        )}

        <div
          role="status"
          className={cn(
            'flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3',
            tooMuch && 'bg-red-50 text-destructive',
          )}
        >
          <span className="text-[15px]">
            {total === null ? 'Total réparti' : tooMuch ? 'Réparti en trop' : 'Pas encore réparti'}
            {total !== null && (
              <span
                className={cn('block text-[13px]', tooMuch ? undefined : 'text-muted-foreground')}
              >
                sur {formatPrice(total)}
              </span>
            )}
          </span>
          <b className="text-xl font-black tabular-nums">
            {formatPrice(unallocated === null ? planned : Math.abs(unallocated))}
          </b>
        </div>

        {errors.root && (
          <p
            role="alert"
            className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
          >
            {errors.root.message}
          </p>
        )}

        <div className="mt-1 flex gap-2.5 md:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 rounded-full px-5 font-bold"
            onClick={onCancel}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="cta"
            size="lg"
            className="h-12 rounded-full text-base max-md:flex-1 has-[>svg]:px-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Check aria-hidden />
            )}
            Enregistrer
          </Button>
        </div>
      </form>
    </Form>
  );
}
