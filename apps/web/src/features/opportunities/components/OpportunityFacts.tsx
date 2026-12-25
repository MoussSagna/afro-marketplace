import { GUEST_RANGE_LABELS, PLANNED_EVENT_TYPE_LABELS, type Opportunity } from '@afro/common';
import { CalendarDays, MapPin, UserRound, Users, Wallet, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatEventDay } from '@/features/events/lib/eventDisplay';
import { cn } from '@/lib/utils';
import { budgetLabel, eventTypeIcon, placeLabel } from '../lib/opportunityDisplay';

/** Ce que le prestataire sait de l'événement : type, date, lieu, invités ; en détail, le budget et le client. */
export function OpportunityFacts({
  opportunity,
  detailed = false,
}: {
  opportunity: Opportunity;
  detailed?: boolean;
}) {
  return (
    <ul
      className={cn(
        'text-[14.5px] font-semibold',
        detailed
          ? 'grid gap-x-5 gap-y-3 sm:grid-cols-2'
          : 'flex flex-wrap gap-x-5 gap-y-1.5 text-muted-foreground',
      )}
    >
      <Fact icon={eventTypeIcon(opportunity)}>
        {PLANNED_EVENT_TYPE_LABELS[opportunity.eventType]}
      </Fact>
      <Fact icon={CalendarDays}>{formatEventDay(opportunity.eventDate)}</Fact>
      <Fact icon={MapPin}>{placeLabel(opportunity)}</Fact>
      <Fact icon={Users}>{GUEST_RANGE_LABELS[opportunity.guestRange]}</Fact>
      {detailed && (
        <>
          <Fact icon={Wallet}>{budgetLabel(opportunity)}</Fact>
          <Fact icon={UserRound}>{opportunity.clientName}</Fact>
        </>
      )}
    </ul>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      {children}
    </li>
  );
}
