import type { BookingSummary } from '@afro/common';

/** La couleur de chaque état de réservation (cartes ordinateur et téléphone). */
export const BOOKING_STATUS_TONES: Record<BookingSummary['booking']['status'], string> = {
  confirmed: 'bg-success-muted text-success',
  deposit_paid: 'bg-success-muted text-success',
  fully_paid: 'bg-success-muted text-success',
  completed: 'bg-secondary text-foreground',
  cancelled: 'bg-red-50 text-destructive',
  disputed: 'bg-warning-muted text-warning',
};
