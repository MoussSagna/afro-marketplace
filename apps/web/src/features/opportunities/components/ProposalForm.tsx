import {
  ApiError,
  proposalFormSchema,
  useSendEventProposal,
  type EventProposalInput,
  type ProposalFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const MESSAGE_MAX = 1000;

/** « Me proposer » : un message et, si le prestataire veut, un prix « à partir de ». Ce n'est pas un devis. */
export function ProposalForm({ needId, onSent }: { needId: string; onSent(): void }) {
  const form = useForm<ProposalFormValues, unknown, EventProposalInput>({
    resolver: zodResolver(proposalFormSchema),
    defaultValues: { message: '', priceFrom: '' },
  });
  const send = useSendEventProposal(needId);
  const length = useWatch({ control: form.control, name: 'message' }).length;
  const { isSubmitting, errors } = form.formState;

  const submit = form.handleSubmit(async (input) => {
    try {
      await send.mutateAsync(input);
      onSent();
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'Ta proposition n’a pas pu partir. Vérifie ta connexion et réessaie.',
      });
    }
  });

  return (
    <Form {...form}>
      <form
        noValidate
        aria-label="Me proposer"
        onSubmit={(e) => void submit(e)}
        className="flex flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[15px] font-extrabold">Ton message</FormLabel>
              <FormControl>
                <Textarea
                  rows={6}
                  maxLength={MESSAGE_MAX}
                  placeholder="Présente-toi : ton style, ce que tu apportes, ton expérience…"
                  className="rounded-xl bg-card text-base md:text-base"
                  {...field}
                />
              </FormControl>
              <FormDescription className="text-[13.5px]">
                {length} / {MESSAGE_MAX} · 40 caractères minimum. Pas de téléphone ni d’e-mail : ils
                seraient masqués.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="priceFrom"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[15px] font-extrabold">
                <span>
                  Ton prix, à partir de (€){' '}
                  <span className="font-semibold text-muted-foreground">(facultatif)</span>
                </span>
              </FormLabel>
              <FormControl>
                <Input
                  inputMode="decimal"
                  autoComplete="off"
                  className="h-12 rounded-xl bg-card text-base md:text-base"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          variant="cta"
          disabled={isSubmitting}
          className="h-[52px] rounded-full text-base font-bold"
        >
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
          Envoyer ma proposition
        </Button>
      </form>
    </Form>
  );
}
