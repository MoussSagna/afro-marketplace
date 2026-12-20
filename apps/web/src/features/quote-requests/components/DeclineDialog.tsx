import { declineQuoteRequestInputSchema, useDeclineQuoteRequest } from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactElement } from 'react';
import { useForm } from 'react-hook-form';
import { FormDialog } from '@/components/FormDialog';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';

const SUGGESTED_REASONS = [
  'Je ne suis pas disponible à cette date.',
  'Cette demande ne correspond pas à mes prestations.',
  'Le budget est trop éloigné de mes tarifs.',
];

/** S3 : décliner une demande, avec un motif (le client le verra dans la conversation). */
export function DeclineDialog({
  requestId,
  trigger,
  open,
  onOpenChange,
}: {
  requestId: string;
  /** Le bouton qui ouvre la fenêtre (par défaut : « Décliner », contour). `null` : pas de bouton (fenêtre pilotée). */
  trigger?: ReactElement | null;
  /** Fenêtre pilotée par la page (le menu « ⋯ » du téléphone l'ouvre). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const decline = useDeclineQuoteRequest(requestId);
  const form = useForm({
    resolver: zodResolver(declineQuoteRequestInputSchema),
    defaultValues: { reason: '' },
  });

  return (
    <FormDialog
      form={form}
      trigger={trigger === undefined ? <Button variant="outline">Décliner</Button> : trigger}
      open={open}
      onOpenChange={onOpenChange}
      title="Décliner la demande"
      description="Le client verra ton motif dans la conversation. Un refus poli et rapide vaut mieux qu’une demande sans réponse."
      submitLabel="Décliner la demande"
      submitVariant="destructive"
      onSubmit={(values) => decline.mutateAsync(values)}
      errorFallback="Le refus n’a pas pu être envoyé."
    >
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_REASONS.map((reason) => (
          <button
            key={reason}
            type="button"
            onClick={() => form.setValue('reason', reason, { shouldValidate: true })}
            className="rounded-full border bg-card px-3 py-1 text-left text-xs hover:bg-muted"
          >
            {reason}
          </button>
        ))}
      </div>
      <FormField
        control={form.control}
        name="reason"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Motif</FormLabel>
            <FormControl>
              <Textarea rows={3} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </FormDialog>
  );
}
