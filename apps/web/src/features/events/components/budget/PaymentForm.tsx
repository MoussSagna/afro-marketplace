import {
  ApiError,
  initialPaymentForm,
  paymentFormSchema,
  type AddEventPaymentInput,
  type BudgetLine,
  type EventPaymentMethod,
  type PaymentFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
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
import { PAYMENT_METHOD_LABELS } from '../../lib/budgetDisplay';
import { todayInParis } from '../../lib/eventDisplay';
import { EurosInput } from './EurosInput';

const LABEL = 'text-[15px] font-extrabold';
const FIELD = 'h-12 rounded-xl bg-card text-base md:text-base';

/** Noter un paiement fait hors de Wenzee : déjà rempli (la somme attendue, aujourd'hui), il n'y a qu'à valider. */
export function PaymentForm({
  line,
  onSubmit,
  onCancel,
}: {
  line: BudgetLine;
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: AddEventPaymentInput): Promise<unknown>;
  onCancel(): void;
}) {
  const today = todayInParis();
  const form = useForm<PaymentFormValues, unknown, AddEventPaymentInput>({
    resolver: zodResolver(paymentFormSchema(line, today)),
    defaultValues: initialPaymentForm(line, today),
  });
  const { isSubmitting, errors } = form.formState;

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'Le paiement n’a pas pu être enregistré. Vérifie ta connexion et réessaie.',
      });
    }
  });

  return (
    <Form {...form}>
      <form
        onSubmit={submit}
        noValidate
        aria-label="Noter un paiement"
        className="flex flex-col gap-4 border-t pt-4"
      >
        <div className="grid grid-cols-2 items-start gap-3">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Montant payé</FormLabel>
                <FormControl>
                  <EurosInput aria-required {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="paidOn"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Payé le</FormLabel>
                <FormControl>
                  <Input type="date" max={today} aria-required className={FIELD} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="method"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>
                Comment ?{' '}
                <small className="font-semibold text-muted-foreground">(facultatif)</small>
              </FormLabel>
              <FormControl>
                <NativeSelect className={FIELD} {...field}>
                  <option value="">Non précisé</option>
                  {(Object.keys(PAYMENT_METHOD_LABELS) as EventPaymentMethod[]).map((method) => (
                    <option key={method} value={method}>
                      {PAYMENT_METHOD_LABELS[method]}
                    </option>
                  ))}
                </NativeSelect>
              </FormControl>
            </FormItem>
          )}
        />
        {errors.root && (
          <p
            role="alert"
            className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
          >
            {errors.root.message}
          </p>
        )}
        <div className="flex items-center gap-2.5 md:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 rounded-full px-5 font-bold"
            onClick={onCancel}
          >
            Annuler
          </Button>
          {/* Le focus arrive ici : tout est prérempli, et le clavier du téléphone ne s'ouvre pas pour rien. */}
          <Button
            autoFocus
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
            Enregistrer le paiement
          </Button>
        </div>
      </form>
    </Form>
  );
}
