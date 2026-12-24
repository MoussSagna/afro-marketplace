import type { PlannedEvent, ProviderDetails } from '@afro/common';
import { Clock, Star } from 'lucide-react';
import { VerifiedIcon } from '@/features/events/components/VerifiedIcon';
import { formatEventDay } from '@/features/events/lib/eventDisplay';
import { cn } from '@/lib/utils';

const ratingFormat = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Le prestataire à qui part la demande : photo, nom, note, délai de réponse. */
export function ProviderSummary({
  profile: p,
  compact = false,
}: {
  profile: ProviderDetails['profile'];
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3.5',
        compact ? 'rounded-[20px] border bg-card p-3 shadow-card' : 'p-[18px]',
      )}
    >
      {p.coverUrl ? (
        <img
          src={p.coverUrl}
          alt=""
          className={cn(
            'shrink-0 rounded-[14px] bg-muted object-cover',
            compact ? 'size-[52px]' : 'size-[72px]',
          )}
        />
      ) : null}
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[17px] font-extrabold">
          <span className="truncate">{p.displayName}</span>
          {p.isProVerified && <VerifiedIcon className="size-[18px] shrink-0" />}
        </p>
        {!compact && <p className="text-sm text-muted-foreground">{p.city}</p>}
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-sm text-muted-foreground">
          {p.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Star className="size-[15px] fill-ochre text-ochre" aria-hidden />
              <strong className="text-foreground">{ratingFormat.format(p.ratingAverage)}</strong>(
              {p.ratingCount} avis)
            </span>
          )}
          {p.responseTimeHours !== undefined && (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-[15px]" aria-hidden />
              Répond en {p.responseTimeHours} h
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

/** Le récapitulatif (ordinateur) et « Et ensuite ? ». */
export function RequestRecap({
  event,
  guestCount,
  offeringTitle,
  providerName,
}: {
  event?: PlannedEvent;
  /** Ajusté pour cette demande (sinon celui de l'événement). */
  guestCount?: number;
  offeringTitle?: string;
  providerName: string;
}) {
  const rows: [string, string][] = [
    ...(event
      ? ([
          ['Événement', event.name],
          ['Date', formatEventDay(event.date)],
          ['Lieu', `${event.city} (${event.postalCode})`],
          ['Invités', String(guestCount ?? event.guestCount)],
        ] as [string, string][])
      : []),
    ['Formule', offeringTitle ?? 'À définir'],
  ];
  return (
    <>
      <dl className="flex flex-col gap-2.5 border-t px-[18px] py-4 text-[14.5px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t px-[18px] py-4">
        <h2 className="mb-2.5 text-[15px] font-extrabold">Et ensuite ?</h2>
        <ol className="flex flex-col gap-2.5 text-sm">
          {[
            `${providerName} reçoit ta demande et te répond dans la messagerie.`,
            event
              ? 'Son devis apparaît dans ton événement, onglet Prestataires.'
              : 'Son devis apparaît dans « Mes demandes ».',
            'Tu compares et tu choisis, sans engagement.',
          ].map((text, i) => (
            <li key={text} className="flex items-start gap-2.5 leading-snug">
              <span
                aria-hidden
                className="grid size-[22px] shrink-0 place-items-center rounded-full bg-muted text-xs font-extrabold"
              >
                {i + 1}
              </span>
              {text}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
