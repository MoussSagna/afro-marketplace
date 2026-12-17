import {
  BOOKING_STATUS_SHORT_LABELS,
  EVENT_TYPE_LABELS,
  daysUntilLabel,
  formatPrice,
  type BookingSummary,
  type QuoteRequestSummary,
} from '@afro/common';
import { Check, ChevronRight, FileText, MessageCircle, MessageSquare, Star } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BOOKING_STATUS_TONES } from '../lib/bookingStatusTones';
import { eventPhoto } from '@/features/quote-requests/lib/eventPhotos';

/** « sam. 26 déc. 2026 » */
const cardDate = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const pill =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold whitespace-nowrap';

/**
 * Une réservation sur téléphone (sprint T4, maquette `telephone-reservations`) : vignette, « Type · Client »,
 * date · ville · invités, puis l'état et le montant. À venir : « Dans N jours » et les boutons Message et
 * Détails. Passée : l'avis (étoiles, ou « À répondre » s'il attend une réponse). Toute la carte ouvre le détail.
 */
export function ProBookingPhoneCard({
  summary,
  request,
  today,
}: {
  summary: BookingSummary;
  request?: QuoteRequestSummary;
  today: string;
}) {
  const { booking, client, review } = summary;
  const name = `${client.firstName} ${client.lastNameInitial}`;
  const eventType = request?.request.eventType;
  const title = eventType ? EVENT_TYPE_LABELS[eventType] : 'Événement';
  const photo = eventType
    ? eventPhoto(eventType, '/images/hero/celebration-900.webp')
    : '/images/hero/celebration-900.webp';
  const isUpcoming = booking.status !== 'cancelled' && booking.eventDate >= today;
  const guests = request?.request.guestCount;
  const meta = [
    cardDate.format(new Date(`${booking.eventDate}T00:00:00Z`)),
    request?.request.eventCity,
    guests ? `${guests} invités` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article
      aria-label={`${title}, ${name}`}
      className="relative rounded-[20px] border border-[#f1e5d8] bg-card p-3.5 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="size-14 shrink-0 overflow-hidden rounded-[14px] bg-secondary">
          <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-[15.5px] leading-snug font-black">
            <Link
              to={`/pro/demandes/${booking.quoteRequestId}`}
              className="rounded outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {title} · {name}
            </Link>
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{meta}</p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {isUpcoming || booking.status === 'cancelled' || !review ? (
            <span className={cn(pill, BOOKING_STATUS_TONES[booking.status])}>
              {booking.status !== 'cancelled' && <Check aria-hidden className="size-3.5" />}
              {BOOKING_STATUS_SHORT_LABELS[booking.status]}
            </span>
          ) : review.providerReply ? (
            <span className={cn(pill, 'bg-success-muted text-success')}>
              <span aria-label={`Note ${review.rating} sur 5`} role="img" className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    aria-hidden
                    className={cn(
                      'size-3.5 text-ochre',
                      n <= review.rating ? 'fill-current' : 'opacity-60',
                    )}
                  />
                ))}
              </span>
              Avis reçu
            </span>
          ) : (
            <span className={cn(pill, 'bg-warning-muted text-warning')}>
              <MessageSquare aria-hidden className="size-3.5" />
              Avis à répondre
            </span>
          )}
          {isUpcoming && (
            <span className={cn(pill, 'bg-card shadow-[inset_0_0_0_1.5px_var(--color-border)]')}>
              {daysUntilLabel(booking.eventDate, today)}
            </span>
          )}
        </div>
        <span className="text-right text-[14px] font-black whitespace-nowrap">
          {formatPrice(booking.totalAmount)}
        </span>
      </div>

      {isUpcoming && (
        <div className="relative z-10 mt-3 flex gap-2">
          {request && (
            <Button
              asChild
              variant="secondary"
              className="h-10 flex-1 rounded-xl bg-muted font-extrabold"
            >
              <Link to={`/pro/messages/${request.conversationId}`} aria-label={`Écrire à ${name}`}>
                <MessageCircle aria-hidden />
                Message
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" className="h-10 flex-1 rounded-xl font-extrabold">
            <Link to={`/pro/demandes/${booking.quoteRequestId}`}>
              <FileText aria-hidden />
              Détails
            </Link>
          </Button>
        </div>
      )}
    </article>
  );
}
