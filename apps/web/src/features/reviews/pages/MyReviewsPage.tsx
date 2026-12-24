import {
  formatEventDate,
  groupClientReviews,
  useBookings,
  type BookingSummary,
  type ReviewedBooking,
} from '@afro/common';
import { Star } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { PhoneSectionHeader } from '@/components/layout/PhoneSectionHeader';
import { Rating } from '@/components/Rating';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatInstantLong } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { SubRatingList } from '../components/SubRatingList';

/**
 * « Mes avis » (client) : les prestations terminées qui attendent un avis, puis les avis déjà écrits, avec la
 * réponse du prestataire. Tout vient de ses réservations (chacune porte son avis) : pas d'appel en plus.
 */
export function MyReviewsPage() {
  const bookings = useBookings('client');
  const userId = useSessionStore((state) => state.user?.id ?? '');
  const isPhone = useIsPhone();
  usePageMeta('Mes avis');

  if (bookings.isPending)
    return <Skeleton className="h-64 rounded-xl" role="status" aria-label="Chargement" />;
  if (bookings.isError) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 p-4 text-destructive">
        Impossible de charger tes avis.
      </p>
    );
  }

  const { toReview, reviewed } = groupClientReviews(bookings.data, userId);

  return (
    <section aria-labelledby="my-reviews-title" className="flex flex-col gap-8">
      {isPhone ? (
        <PhoneSectionHeader
          title="Mes avis"
          backTo="/espace/compte"
          headingId="my-reviews-title"
          className="-mb-4"
        />
      ) : (
        <h1
          id="my-reviews-title"
          className="font-display text-[28px] font-semibold sm:text-4xl lg:text-[40px]"
        >
          Mes avis
        </h1>
      )}
      {toReview.length === 0 && reviewed.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Pas encore d’avis"
          description="Tu pourras donner ton avis sur un prestataire une fois la prestation terminée."
          action={
            <Button asChild>
              <Link to="/espace/reservations">Voir mes réservations</Link>
            </Button>
          }
        />
      ) : (
        <>
          {toReview.length > 0 && (
            <div aria-labelledby="to-review-title" role="region">
              <h2 id="to-review-title" className="mb-4 text-xl font-semibold sm:text-2xl">
                À laisser ({toReview.length})
              </h2>
              <ul className="flex flex-col gap-3">
                {toReview.map((summary) => (
                  <li key={summary.booking.id}>
                    <ToReviewCard summary={summary} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div aria-labelledby="reviewed-title" role="region">
            <h2 id="reviewed-title" className="mb-4 text-xl font-semibold sm:text-2xl">
              Avis laissés ({reviewed.length})
            </h2>
            {reviewed.length === 0 ? (
              <p className="text-muted-foreground">Tu n’as pas encore laissé d’avis.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {reviewed.map((summary) => (
                  <li key={summary.review.id}>
                    <ReviewCard summary={summary} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}

/** La photo du prestataire, décorative : son nom est écrit à côté. */
function ProviderPhoto({ provider }: Pick<BookingSummary, 'provider'>) {
  return provider.coverUrl ? (
    <img
      src={provider.coverUrl}
      alt=""
      loading="lazy"
      className="size-14 shrink-0 rounded-xl object-cover"
    />
  ) : (
    <span
      aria-hidden
      className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-secondary font-display text-xl font-semibold text-primary"
    >
      {provider.displayName.charAt(0)}
    </span>
  );
}

/** Une prestation terminée, sans avis : le bouton ouvre le formulaire. */
function ToReviewCard({ summary }: { summary: BookingSummary }) {
  const { booking, provider } = summary;
  return (
    <article
      aria-label={provider.displayName}
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4 shadow-card sm:px-6 sm:py-5"
    >
      <div className="flex min-w-0 items-center gap-4">
        <ProviderPhoto provider={provider} />
        <div className="min-w-0">
          <h3 className="font-sans text-base font-semibold">{provider.displayName}</h3>
          <p className="text-sm text-muted-foreground">
            Prestation du {formatEventDate(booking.eventDate)}
          </p>
        </div>
      </div>
      <Button asChild variant="cta" className="max-sm:w-full">
        <Link to={`/espace/avis/${booking.id}`} state={{ from: 'my-reviews' }}>
          <Star aria-hidden />
          Laisser un avis
        </Link>
      </Button>
    </article>
  );
}

/** Un avis écrit : la note, le commentaire et la réponse du prestataire. Il ne se modifie pas. */
function ReviewCard({ summary }: { summary: ReviewedBooking }) {
  const { booking, provider, review } = summary;
  return (
    <article
      aria-label={`Ton avis sur ${provider.displayName}`}
      className="rounded-2xl border bg-card p-4 shadow-card sm:px-6 sm:py-5"
    >
      <div className="flex items-center gap-4">
        <ProviderPhoto provider={provider} />
        <div className="min-w-0 flex-1">
          <h3 className="font-sans text-base font-semibold">
            <Link to={`/prestataires/${provider.slug}`} className="hover:underline">
              {provider.displayName}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            Prestation du {formatEventDate(booking.eventDate)}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Rating value={review.rating} />
        <p className="text-sm text-muted-foreground">
          Avis du <time dateTime={review.createdAt}>{formatInstantLong(review.createdAt)}</time>
        </p>
        {review.status === 'hidden' && (
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
            Masqué par la modération
          </span>
        )}
      </div>
      {review.subRatings && <SubRatingList subRatings={review.subRatings} />}
      {review.comment && <p className="mt-3 leading-relaxed">{review.comment}</p>}
      {review.providerReply && (
        <blockquote className="mt-3 border-l-2 border-ochre pl-3 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Réponse de {provider.displayName}</p>
          {review.providerReply}
        </blockquote>
      )}
    </article>
  );
}
