import { useMyProposals } from '@afro/common';
import { Megaphone } from 'lucide-react';
import { cn } from '@/lib/utils';

/** « Vient de ta proposition » : cette demande de devis fait suite à une proposition (« Opportunités »). Sinon, rien. */
export function FromProposalBadge({
  requestId,
  className,
}: {
  requestId: string;
  className?: string;
}) {
  const proposals = useMyProposals();
  if (!proposals.data?.some((o) => o.myProposal?.quoteRequestId === requestId)) return null;
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-bold whitespace-nowrap text-foreground',
        className,
      )}
    >
      <Megaphone className="size-3.5" aria-hidden />
      Vient de ta proposition
    </span>
  );
}
