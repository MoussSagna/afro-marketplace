import {
  acceptQuoteInputSchema,
  computeDepositAmount,
  describeCancellationPolicy,
  formatPrice,
  useAcceptQuote,
  type CancellationPolicy,
  type Quote,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormDialog } from '@/components/FormDialog';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

/**
 * C3 : accepter un devis. Le client donne l'adresse précise de l'événement
 * (elle n'est révélée au prestataire qu'à ce moment) et voit les conditions
 * d'annulation avant de s'engager.
 */
export function AcceptQuoteDialog({
  quote,
  cancellationPolicy,
}: {
  quote: Quote;
  cancellationPolicy: CancellationPolicy;
}) {
  const accept = useAcceptQuote(quote.id);
  const form = useForm({
    resolver: zodResolver(acceptQuoteInputSchema),
    defaultValues: { eventAddress: '' },
  });

  return (
    <FormDialog
      form={form}
      trigger={<Button variant="cta">Accepter le devis</Button>}
      title={`Accepter le devis n° ${quote.version}`}
      description={
        <>
          Total {formatPrice(quote.totalAmount)}, dont un acompte de{' '}
          {formatPrice(computeDepositAmount(quote.totalAmount, quote.depositRate))} à régler
          directement au prestataire.
        </>
      }
      submitLabel="Confirmer la réservation"
      onSubmit={(values) => accept.mutateAsync(values)}
      errorFallback="L’acceptation a échoué."
    >
      <FormField
        control={form.control}
        name="eventAddress"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Adresse de l’événement</FormLabel>
            <FormControl>
              <Input
                autoComplete="street-address"
                placeholder="Ex. : 12 rue des Fêtes, 94000 Créteil"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="rounded-lg bg-muted p-3 text-sm">
        <p className="font-medium">Conditions d’annulation</p>
        <ul className="mt-1 list-disc pl-5 text-muted-foreground">
          {describeCancellationPolicy(cancellationPolicy).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </FormDialog>
  );
}
