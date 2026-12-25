import {
  QUOTE_EXPIRING_DAYS,
  formatPrice,
  quoteDaysLeft,
  toIsoDate,
  validQuotes,
  type EventQuoteGroup,
} from '@afro/common';
import { Columns3 } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { compareCardTitle, compareUrl } from '../../lib/compareDisplay';
import { plural } from '../../lib/eventDisplay';

/** « Compare tes 3 devis de traiteur » : l'entrée du comparateur, dans l'onglet « Prestataires ». */
export function CompareQuotesCard({ eventId, group }: { eventId: string; group: EventQuoteGroup }) {
  const { category, received } = group;
  const prices = validQuotes(group).map((e) => e.latestQuote.totalAmount);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const titleId = `compare-${category.slug}`;
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-card p-4 shadow-card sm:px-5"
    >
      <div aria-hidden className="flex shrink-0 -space-x-3">
        {received.slice(0, 3).map(({ provider }) => (
          <img
            key={provider.id}
            src={provider.coverUrl}
            alt=""
            loading="lazy"
            className="size-12 rounded-full bg-muted object-cover ring-3 ring-card"
          />
        ))}
      </div>
      <div className="min-w-0 flex-1 basis-60">
        <h2 id={titleId} className="font-sans text-[17px] leading-snug font-extrabold">
          {compareCardTitle(category, received.length)}
        </h2>
        <p className="mt-0.5 text-[15px] text-muted-foreground">
          {low === high ? formatPrice(low) : `De ${formatPrice(low)} à ${formatPrice(high)}`}
          {expiryHint(group)}
        </p>
      </div>
      <Button asChild variant="cta" size="lg" className="h-12 rounded-full text-base max-md:w-full">
        <Link to={compareUrl(eventId, category.slug)}>
          <Columns3 aria-hidden />
          Comparer <span className="sr-only">: {category.name}</span>
        </Link>
      </Button>
    </section>
  );
}

/** « , un devis expire dans 5 jours » : le plus pressé, sinon ceux déjà expirés, sinon rien. */
function expiryHint(group: EventQuoteGroup): string {
  // Le jour du serveur (UTC) : c'est lui qui refuse un devis expiré.
  const today = toIsoDate(new Date());
  const left = Math.min(
    ...validQuotes(group).map((e) => quoteDaysLeft(e.latestQuote.validUntil, today)),
  );
  if (left <= QUOTE_EXPIRING_DAYS) {
    const when = left <= 0 ? 'aujourd’hui' : left === 1 ? 'demain' : `dans ${plural(left, 'jour')}`;
    return `, un devis expire ${when}`;
  }
  const expired = group.received.length - validQuotes(group).length;
  return expired > 0 ? `, ${plural(expired, 'devis expiré', 'devis expirés')}` : '';
}
