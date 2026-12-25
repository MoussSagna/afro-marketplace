import {
  GUEST_RANGE_LABELS,
  PLANNED_EVENT_TYPE_LABELS,
  eurosToCents,
  formatBudgetSpan,
  guestRangeOf,
  maskContactDetails,
  type NeedFormValues,
  type PlannedEvent,
} from '@afro/common';
import { CalendarDays, Lock, MapPin, Tag, UserRound, Wallet, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useSessionStore } from '@/stores/session';
import { EVENT_TYPE_ICONS, formatEventDay } from '../../lib/eventDisplay';

/**
 * Le besoin tel qu'un prestataire le verra : fourchette d'invités, ville sans code postal, prénom et initiale,
 * coordonnées masquées comme le fera le serveur.
 */
export function NeedPreview({
  event,
  values,
  categoryName,
}: {
  event: PlannedEvent;
  values: NeedFormValues;
  categoryName?: string;
}) {
  const user = useSessionStore((state) => state.user);
  const title = maskContactDetails(values.title.trim()).text;
  const description = maskContactDetails(values.description.trim()).text;
  const budget =
    values.showBudget &&
    formatBudgetSpan(eurosToCents(values.budgetMin), eurosToCents(values.budgetMax));
  const clientName = user && `${user.firstName} ${user.lastName.charAt(0)}.`;

  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-[17px] leading-snug font-extrabold [overflow-wrap:anywhere]">
        {title || <span className="text-muted-foreground">Ton titre s’affichera ici</span>}
      </p>
      <ul className="flex flex-col gap-2 text-[14.5px] font-semibold">
        {categoryName && <Line icon={Tag}>{categoryName}</Line>}
        <Line icon={EVENT_TYPE_ICONS[event.type]}>
          {PLANNED_EVENT_TYPE_LABELS[event.type]},{' '}
          {GUEST_RANGE_LABELS[guestRangeOf(event.guestCount)]}
        </Line>
        <Line icon={CalendarDays}>{formatEventDay(event.date)}</Line>
        <Line icon={MapPin}>{event.city}</Line>
        <Line icon={Wallet}>{budget || 'Budget non affiché'}</Line>
        {clientName && <Line icon={UserRound}>{clientName}</Line>}
      </ul>
      {description && (
        <p className="text-[15px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line">
          {description}
        </p>
      )}
      <p className="flex gap-2.5 rounded-xl bg-muted p-3.5 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          <b>Jamais montrés :</b> ton nom complet, ton adresse, ton téléphone, ton e-mail et ton
          budget total.
        </span>
      </p>
    </div>
  );
}

function Line({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span>{children}</span>
    </li>
  );
}
