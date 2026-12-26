import {
  ApiError,
  acceptQuoteInputSchema,
  cancellationDeadlines,
  computeDepositAmount,
  formatPrice,
  projectQuote,
  useAcceptQuote,
  useProvider,
  type CompareColumn,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { capitalize, formatDayLong } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { marginLabel, postBudgetTitle, refundLabel } from '../../lib/compareDisplay';
import { plural } from '../../lib/eventDisplay';
import { EventPanel } from '../EventPanel';
import type { CompareContext } from './compareRows';

const BUTTON = 'h-12 rounded-full px-6 text-base font-bold';

/**
 * Accepter un devis depuis le comparateur : ce que l'on paie, ce qui reste au budget, l'adresse et les conditions
 * d'annulation en dates. À monter à l'ouverture (le formulaire repart de zéro).
 */
export function AcceptQuotePanel({
  column,
  ctx,
  onClose,
  onAccepted,
}: {
  column: CompareColumn;
  ctx: CompareContext;
  onClose(): void;
  onAccepted(): void;
}) {
  const { entry, quote, request } = column;
  const { displayName, slug } = entry.provider;
  const accept = useAcceptQuote(quote.id);
  const profile = useProvider(slug);
  const form = useForm({
    resolver: zodResolver(acceptQuoteInputSchema),
    defaultValues: { eventAddress: '' },
  });
  const { isSubmitting, errors } = form.formState;
  // Figé à l'ouverture : une fois le devis accepté, le budget rechargé le compterait deux fois.
  const [{ postMargin, remaining }] = useState(() =>
    projectQuote(ctx.summary, ctx.post ?? { planned: null, committed: 0 }, quote.totalAmount),
  );
  const guests = request.guestCount ?? ctx.event.guestCount;
  const deadlines =
    profile.data &&
    cancellationDeadlines(profile.data.profile.cancellationPolicy, request.eventDate, ctx.today);

  const submit = form.handleSubmit(async (values) => {
    try {
      await accept.mutateAsync(values);
      onAccepted();
    } catch (error) {
      form.setError('root', {
        message: error instanceof ApiError ? error.message : 'L’acceptation a échoué.',
      });
    }
  });

  return (
    <EventPanel
      open
      onOpenChange={(open) => !open && !isSubmitting && onClose()}
      title={`Accepter le devis de ${displayName}`}
      description={`${capitalize(formatDayLong(request.eventDate))} ${request.eventDate.slice(0, 4)}, ${plural(guests, 'invité')}`}
    >
      <Form {...form}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <dl className="flex flex-col gap-2.5 rounded-2xl bg-muted p-4">
            <Line label="Total" value={formatPrice(quote.totalAmount)} />
            <Line
              label="Acompte à régler au prestataire"
              value={formatPrice(computeDepositAmount(quote.totalAmount, quote.depositRate))}
            />
            {ctx.post && postMargin !== null && (
              <Line
                label={postBudgetTitle(ctx.post, ctx.categories)}
                value={marginLabel(postMargin)}
                tone={postMargin < 0 ? 'bad' : 'good'}
              />
            )}
            {remaining !== null && remaining < 0 && (
              <Line label="Budget total" value={marginLabel(remaining)} tone="bad" />
            )}
          </dl>
          <FormField
            control={form.control}
            name="eventAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-extrabold">Adresse de l’événement</FormLabel>
                <FormControl>
                  <Input
                    autoComplete="street-address"
                    placeholder="Ex. : 12 rue des Fêtes, 94000 Créteil"
                    className="h-12 rounded-xl px-4 text-base md:text-base"
                    {...field}
                  />
                </FormControl>
                <FormDescription>Le prestataire ne la voit qu’après ton accord.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div>
            <h3 className="font-sans text-base font-extrabold">Si tu annules</h3>
            <p className="mt-0.5 text-[15px] text-muted-foreground">
              {deadlines
                ? `${refundLabel(deadlines)}${deadlines.length > 0 ? ', puis plus rien' : ''}.`
                : profile.isError
                  ? 'Conditions indisponibles pour l’instant. Réessaie dans un instant.'
                  : 'Chargement des conditions…'}
            </p>
          </div>
          {errors.root && (
            <p role="alert" className="text-[15px] text-destructive">
              {errors.root.message}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2.5 md:flex-row md:justify-end">
            <Button
              type="button"
              variant="outline"
              className={cn(
                BUTTON,
                'max-md:border-0 max-md:bg-transparent max-md:shadow-none max-md:text-primary',
              )}
              disabled={isSubmitting}
              onClick={onClose}
            >
              Annuler
            </Button>
            {/* On n'engage personne sans lui avoir montré les conditions d'annulation. */}
            <Button
              type="submit"
              variant="cta"
              className={BUTTON}
              disabled={isSubmitting || !deadlines}
            >
              Confirmer la réservation
            </Button>
          </div>
        </form>
      </Form>
    </EventPanel>
  );
}

function Line({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) {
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
