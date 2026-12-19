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
 * Toucher la carte ouvre aussi la fiche. En mode sélection (PR 5b), chaque carte a sa case : la toucher
 * coche ou décoche l'invité.
 */
export function GuestCards({
  guests,
  onOpen,
  onStatusChange,
  statusPending,
  selected,
  onToggle,
}: {
  guests: readonly EventGuest[];
  /** Les invités cochés : présent, la liste est en mode sélection. */
  selected?: ReadonlySet<string>;
  onToggle?(guest: EventGuest): void;
  onOpen(guest: EventGuest): void;
  onStatusChange(guest: EventGuest, status: EventGuestStatus): void;
  statusPending: boolean;
}) {
  return (
    <ul className="flex flex-col gap-2.5">
      {guests.map((guest) => {
        const name = guestFullName(guest);
        return (
          <li
            key={guest.id}
            data-testid="guest-card"
            data-selected={selected?.has(guest.id) || undefined}
            className={cn(
              'flex items-center gap-2 rounded-[20px] border-[1.5px] border-transparent bg-card py-3 pr-1.5 pl-3 shadow-card',
              selected && 'pr-3',
              selected?.has(guest.id) && 'border-[#5a2410] bg-[#fdf3e7]',
            )}
          >
            {selected ? (
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[14px]">
                <input
                  type="checkbox"
                  aria-label={`Sélectionner ${name}`}
                  checked={selected.has(guest.id)}
                  onChange={() => onToggle?.(guest)}
                  className="size-5 shrink-0 accent-[#5a2410]"
                />
                <CardBody guest={guest} />
              </label>
            ) : (
              <button
                type="button"
                onClick={() => onOpen(guest)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-[14px] text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CardBody guest={guest} />
              </button>
            )}
            <GuestStatusMenu
              status={guest.status}
              guestName={name}
              disabled={statusPending}
              onChange={(status) => onStatusChange(guest, status)}
            />
            {!selected && (
              <button
                type="button"
                aria-label={`Fiche de ${name}`}
                onClick={() => onOpen(guest)}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MoreVertical className="size-5" aria-hidden />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Les initiales, le nom (barré s'il a décliné), le groupe, accompagnants et enfants, ce qui est renseigné. */
function CardBody({ guest }: { guest: EventGuest }) {
  const party = guestPartyLabel(guest);
  return (
    <>
      <GuestAvatar guest={guest} className="size-11" />
      <span className="min-w-0">
        <span
          className={cn(
            'block text-[16px] leading-snug font-extrabold [overflow-wrap:anywhere]',
            guest.status === 'declined' && 'text-muted-foreground line-through',
          )}
        >
          {guestFullName(guest)}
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
    </>
  );
}
