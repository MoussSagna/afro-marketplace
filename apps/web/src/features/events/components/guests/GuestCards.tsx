import { guestFullName, type EventGuest, type EventGuestStatus } from '@afro/common';
import { Mail, MoreVertical, Phone, Utensils } from 'lucide-react';
import { cn } from '@/lib/utils';
import { guestPartyLabel } from '../../lib/guestList';
import { GuestAvatar } from './GuestAvatar';
import { GuestStatusMenu } from './GuestStatus';

/**
 * La liste des invités sur téléphone (maquette `telephone` et `m-liste`) : une carte par invité, avec
 * ses initiales, son groupe, accompagnants et enfants, des icônes pour ce qui est renseigné (régime,
 * téléphone, e-mail), la pastille de réponse (menu pour la changer) et « ⋮ », qui ouvre sa fiche.
 * Toucher la carte ouvre aussi la fiche.
 */
export function GuestCards({
  guests,
  onOpen,
  onStatusChange,
  statusPending,
}: {
  guests: readonly EventGuest[];
  onOpen(guest: EventGuest): void;
  onStatusChange(guest: EventGuest, status: EventGuestStatus): void;
  statusPending: boolean;
}) {
  return (
    <ul className="flex flex-col gap-2.5">
      {guests.map((guest) => {
        const name = guestFullName(guest);
        const party = guestPartyLabel(guest);
        return (
          <li
            key={guest.id}
            data-testid="guest-card"
            className="flex items-center gap-2 rounded-[20px] bg-card py-3 pr-1.5 pl-3 shadow-card"
          >
            <button
              type="button"
              onClick={() => onOpen(guest)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-[14px] text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GuestAvatar guest={guest} className="size-11" />
              <span className="min-w-0">
                <span
                  className={cn(
                    'block text-[16px] leading-snug font-extrabold [overflow-wrap:anywhere]',
                    guest.status === 'declined' && 'text-muted-foreground line-through',
                  )}
                >
                  {name}
                </span>
                {guest.group && (
                  <span className="mt-0.5 inline-block max-w-full truncate rounded-md bg-muted px-1.5 text-xs font-extrabold text-muted-foreground">
                    {guest.group}
                  </span>
                )}
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
                  {party && <span>{party}</span>}
                  {guest.notes && <Utensils className="size-3.5" aria-label="Régime ou note" />}
                  {guest.phone && <Phone className="size-3.5" aria-label="Téléphone" />}
                  {guest.email && <Mail className="size-3.5" aria-label="E-mail" />}
                </span>
              </span>
            </button>
            <GuestStatusMenu
              status={guest.status}
              guestName={name}
              disabled={statusPending}
              onChange={(status) => onStatusChange(guest, status)}
            />
            <button
              type="button"
              aria-label={`Fiche de ${name}`}
              onClick={() => onOpen(guest)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MoreVertical className="size-5" aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
