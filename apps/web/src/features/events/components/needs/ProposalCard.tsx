import {
  canRequestEventQuote,
  formatPrice,
  type EventDetails,
  type ReceivedProposal,
} from '@afro/common';
import { FileText, Send, X } from 'lucide-react';
import { Link } from 'react-router';
import { Rating } from '@/components/Rating';
import { Button } from '@/components/ui/button';
import { withEventContext } from '../../lib/eventSearch';
import { EventProviderStatusBadge } from '../EventBadges';
import { VerifiedIcon } from '../VerifiedIcon';

/**
 * Une proposition reçue : le prestataire, son message, son prix indicatif, puis « Demander le devis » (la page de
 * demande, reprise de l'événement) ou « Décliner ». Devis déjà demandé : son statut et un lien vers la demande.
 */
export function ProposalCard({
  received: { proposal, provider },
  eventId,
  entry,
  needFilled,
  onDecline,
}: {
  received: ReceivedProposal;
  eventId: string;
  /** Le prestataire dans l'événement, s'il y est déjà. */
  entry?: EventDetails['providers'][number];
  /** Besoin pourvu : plus de « Demander le devis » ni de « Décliner ». */
  needFilled: boolean;
  onDecline(): void;
}) {
  const profileUrl = withEventContext(`/prestataires/${provider.slug}`, eventId);
  const asked = entry && !canRequestEventQuote(entry.status);
  return (
    <li className="flex flex-col gap-3.5 rounded-[20px] bg-card p-4 shadow-card sm:p-5">
      <div className="flex items-center gap-3.5">
        <img
          src={provider.coverUrl}
          alt=""
          loading="lazy"
          className="size-14 shrink-0 rounded-[14px] bg-muted object-cover sm:size-[76px]"
        />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 font-sans text-base font-extrabold sm:text-lg">
            <Link to={profileUrl} className="min-w-0 hover:text-primary hover:underline">
              {provider.displayName}
            </Link>
            {provider.isProVerified && <VerifiedIcon />}
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            {provider.ratingCount > 0 && (
              <Rating
                value={provider.ratingAverage}
                count={provider.ratingCount}
                variant="compact"
              />
            )}
            <span>{provider.city}</span>
          </p>
        </div>
        {proposal.priceFrom !== undefined && (
          <p className="shrink-0 text-right">
            <span className="block text-[13px] text-muted-foreground">à partir de</span>
            <b className="text-lg font-extrabold tabular-nums sm:text-[22px]">
              {formatPrice(proposal.priceFrom)}
            </b>
          </p>
        )}
      </div>
      <p className="text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">
        {proposal.message}
      </p>
      {asked ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <EventProviderStatusBadge status={entry.status} />
          {entry.link.quoteRequestId && (
            <Button asChild variant="outline" className="h-11 rounded-full px-4 font-bold">
              <Link to={`/espace/demandes/${entry.link.quoteRequestId}`}>
                <FileText aria-hidden />
                Voir la demande
              </Link>
            </Button>
          )}
        </div>
      ) : needFilled ? null : (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="cta"
            className="h-11 rounded-full font-bold max-sm:flex-1 sm:px-5"
          >
            <Link
              to={withEventContext(`/prestataires/${provider.slug}/demande`, eventId)}
              aria-label={`Demander le devis à ${provider.displayName}`}
            >
              <Send aria-hidden />
              Demander le devis
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="hidden h-11 rounded-full px-5 font-bold sm:flex"
          >
            <Link to={profileUrl} aria-label={`Voir la fiche de ${provider.displayName}`}>
              Voir la fiche
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="h-11 rounded-full font-bold max-sm:size-11 max-sm:border sm:px-4"
            aria-label={`Décliner la proposition de ${provider.displayName}`}
            onClick={onDecline}
          >
            <X className="sm:hidden" aria-hidden />
            <span className="max-sm:hidden">Décliner</span>
          </Button>
        </div>
      )}
    </li>
  );
}
