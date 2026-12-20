import {
  cancelBookingInputSchema,
  computeCancellationRefund,
  formatPrice,
  toIsoDate,
  useCancelBooking,
  type Booking,
  type Side,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormDialog } from '@/components/FormDialog';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';

/** Annuler une réservation, en montrant AVANT ce que prévoit la politique (règle n° 9). */
export function CancelBookingDialog({ booking, side }: { booking: Booking; side: Side }) {
  const cancel = useCancelBooking(booking.id);
  const form = useForm({
    resolver: zodResolver(cancelBookingInputSchema),
    defaultValues: { reason: '' },
  });
  const refund = computeCancellationRefund({
    policy: booking.cancellationPolicy,
    amountPaid: booking.depositAmount,
    eventDate: booking.eventDate,
    cancelledOn: toIsoDate(new Date()),
    cancelledBy: side,
  });

  return (
    <FormDialog
      form={form}
      trigger={
        <Button variant="ghost" className="text-destructive">
          Annuler la réservation
        </Button>
      }
      title="Annuler la réservation ?"
      description={
        <>
          {side === 'provider'
            ? 'Si tu annules, le client doit être remboursé en totalité de son acompte.'
            : `L’événement est dans ${refund.daysBeforeEvent} jours : selon les conditions, ${refund.refundPercent} % de l’acompte te sera remboursé (${formatPrice(refund.refundAmount)} sur ${formatPrice(booking.depositAmount)}).`}{' '}
          Le paiement se fait hors de la plateforme : le remboursement se règle directement entre
          vous.
        </>
      }
      submitLabel="Confirmer l’annulation"
      submitVariant="destructive"
      onSubmit={(values) => cancel.mutateAsync(values)}
      errorFallback="L’annulation a échoué."
    >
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
