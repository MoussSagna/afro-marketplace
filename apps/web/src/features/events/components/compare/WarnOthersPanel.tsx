import {
  ApiError,
  formatPrice,
  otherProviderChosenMessage,
  useDeclineOtherQuotes,
  type Category,
} from '@afro/common';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSessionStore } from '@/stores/session';
import { toast } from '@/stores/toasts';
import { warnOthersTitle } from '../../lib/compareDisplay';
import { EventPanel } from '../EventPanel';
import type { CompareColumn } from './compareRows';

const BUTTON = 'h-12 rounded-full px-6 text-base font-bold';

/** Un prestataire vient d'être réservé : proposer de refuser les autres devis. Jamais automatique. */
export function WarnOthersPanel({
  bookedName,
  category,
  others,
  onDone,
}: {
  bookedName: string;
  category: Category;
  others: CompareColumn[];
  /** Refusés ou « Plus tard ». */
  onDone(): void;
}) {
  const decline = useDeclineOtherQuotes();
  const firstName = useSessionStore((s) => s.user?.firstName) ?? 'Ton client';
  const one = others.length === 1;

  return (
    <EventPanel
      open
      onOpenChange={(open) => !open && !decline.isPending && onDone()}
      title={`${bookedName} est réservé`}
      description={warnOthersTitle(category, others.length)}
    >
      <div className="flex flex-col gap-5">
        <ul className="flex flex-col gap-4">
          {others.map(({ entry: { provider }, quote }) => (
            <li key={provider.id} className="flex items-center gap-3">
              <img
                src={provider.coverUrl}
                alt=""
                className="size-12 shrink-0 rounded-xl bg-muted object-cover"
              />
              <div className="min-w-0">
                <p className="font-extrabold [overflow-wrap:anywhere]">{provider.displayName}</p>
                <p className="text-[15px] text-muted-foreground">
                  Devis de {formatPrice(quote.totalAmount)}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="flex gap-3 rounded-2xl bg-muted p-4 text-[15px] text-muted-foreground">
          <MessageCircle className="mt-0.5 size-[18px] shrink-0" aria-hidden />
          <span>
            {one ? 'Il recevra' : 'Ils recevront'} : « {otherProviderChosenMessage(firstName)} »
          </span>
        </p>
        {decline.isError && (
          <p role="alert" className="text-[15px] text-destructive">
            {decline.error instanceof ApiError
              ? decline.error.message
              : 'L’envoi a échoué. Réessaie.'}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2.5 md:flex-row md:justify-end">
          <Button
            variant="outline"
            className={`${BUTTON} max-md:border-0 max-md:bg-transparent max-md:shadow-none max-md:text-primary`}
            disabled={decline.isPending}
            onClick={onDone}
          >
            Plus tard
          </Button>
          <Button
            variant="cta"
            className={BUTTON}
            disabled={decline.isPending}
            onClick={() =>
              decline.mutateAsync(others.map((c) => c.quote.id)).then(
                () => {
                  toast({ title: one ? 'Devis refusé' : 'Devis refusés' });
                  onDone();
                },
                // L'erreur s'affiche au-dessus des boutons.
                () => {},
              )
            }
          >
            {one ? 'Refuser son devis' : 'Refuser leurs devis'}
          </Button>
        </div>
      </div>
    </EventPanel>
  );
}
