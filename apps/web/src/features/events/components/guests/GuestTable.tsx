import { guestFullName, type EventGuest, type EventGuestStatus } from '@afro/common';
import { Pencil, Trash2, UserPlus, Utensils } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  formatGuestDay,
  guestInitials,
  guestPartyLabel,
  pageSelectionState,
} from '../../lib/guestList';
import { GuestStatusMenu } from './GuestStatus';

/** Les couleurs des initiales, tirées de la palette (une par invité, stable). */
const AVATAR_TONES = [
  'bg-muted text-primary',
  'bg-warning-muted text-warning',
  'bg-success-muted text-success',
  'bg-secondary text-[#5a2410]',
  'bg-[#f9e0d4] text-[#9a3412]',
];
const toneOf = (id: string) =>
  AVATAR_TONES[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_TONES.length];

function GuestAvatar({ guest, className }: { guest: EventGuest; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-black',
        toneOf(guest.id),
        className,
      )}
    >
      {guestInitials(guest)}
    </span>
  );
}

const empty = (
  <span className="text-[#c9b29b]" aria-label="Non renseigné">
    —
  </span>
);

/**
 * Le tableau des invités (ordinateur). Un invité « décliné » a son nom barré. La pastille de réponse
 * ouvre un menu pour la changer ; le crayon ouvre la fiche dans le panneau de droite. Une case par
 * ligne choisit l'invité ; celle de l'en-tête coche ou décoche toute la page.
 */
export function GuestTable({
  guests,
  editingId,
  onEdit,
  onDelete,
  onStatusChange,
  statusPending,
  selected,
  onToggle,
  onTogglePage,
}: {
  guests: readonly EventGuest[];
  editingId?: string;
  selected: ReadonlySet<string>;
  onToggle(guest: EventGuest): void;
  /** Coche toute la page (`true`) ou la décoche (`false`). */
  onTogglePage(select: boolean): void;
  onEdit(guest: EventGuest): void;
  onDelete(guest: EventGuest): void;
  onStatusChange(guest: EventGuest, status: EventGuestStatus): void;
  statusPending: boolean;
}) {
  const pageState = pageSelectionState(
    guests.map((g) => g.id),
    selected,
  );
  return (
    <div className="overflow-x-auto">
      {/* En attendant la version téléphone (cartes), le tableau garde sa largeur et défile de côté. */}
      <table className="w-full min-w-[820px] border-collapse text-[14.5px]">
        <thead>
          <tr className="border-b bg-[#fcf6ef] text-left text-[12.5px] font-extrabold tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="w-12 py-3 pr-0 pl-[18px]">
              <SelectBox
                label="Sélectionner les invités de la page"
                checked={pageState === 'all'}
                indeterminate={pageState === 'some'}
                onChange={() => onTogglePage(pageState !== 'all')}
              />
            </th>
            <th scope="col" className="py-3 pr-2.5 pl-2">
              Invité
            </th>
            <th scope="col" className="px-2.5 py-3">
              E-mail
            </th>
            <th scope="col" className="px-2.5 py-3">
              Téléphone
            </th>
            <th scope="col" className="px-2.5 py-3">
              Réponse
            </th>
            <th scope="col" className="px-2.5 py-3 whitespace-nowrap">
              Ajouté le
            </th>
            <th scope="col" className="py-3 pr-[18px] pl-2.5 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {guests.map((guest) => {
            const name = guestFullName(guest);
            const party = guestPartyLabel(guest);
            return (
              <tr
                key={guest.id}
                data-testid="guest-row"
                aria-current={guest.id === editingId || undefined}
                data-selected={selected.has(guest.id) || undefined}
                className={cn(
                  'border-b last:border-b-0',
                  selected.has(guest.id) && 'bg-[#fdf3e7]',
                  guest.id === editingId && 'bg-[#fff3e0] shadow-[inset_4px_0_0_var(--ochre)]',
                )}
              >
                <td className="py-2.5 pr-0 pl-[18px]">
                  <SelectBox
                    label={`Sélectionner ${name}`}
                    checked={selected.has(guest.id)}
                    onChange={() => onToggle(guest)}
                  />
                </td>
                <td className="py-2.5 pr-2.5 pl-2">
                  <div className="flex items-center gap-3">
                    <GuestAvatar guest={guest} />
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'font-extrabold',
                          guest.status === 'declined' && 'text-muted-foreground line-through',
                        )}
                      >
                        {name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-muted-foreground">
                        {guest.group && (
                          <span className="rounded-md bg-muted px-1.5 text-xs font-extrabold">
                            {guest.group}
                          </span>
                        )}
                        {party && (
                          <span className="flex items-center gap-1">
                            <UserPlus className="size-3.5" aria-hidden />
                            {party}
                          </span>
                        )}
                        {guest.notes && (
                          <span className="flex items-center gap-1">
                            <Utensils
                              className="size-3.5"
                              aria-label="Alimentation ou commentaire"
                            />
                            {guest.notes}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-2.5 py-2.5 [overflow-wrap:anywhere]">
                  {guest.email ? <EmailText email={guest.email} /> : empty}
                </td>
                <td className="px-2.5 py-2.5 whitespace-nowrap tabular-nums">
                  {guest.phone ?? empty}
                </td>
                <td className="px-2.5 py-2.5">
                  <GuestStatusMenu
                    status={guest.status}
                    guestName={name}
                    disabled={statusPending}
                    onChange={(status) => onStatusChange(guest, status)}
                  />
                </td>
                <td className="px-2.5 py-2.5 whitespace-nowrap text-muted-foreground">
                  {formatGuestDay(guest.createdAt)}
                </td>
                <td className="py-2.5 pr-[18px] pl-2.5">
                  <div className="flex justify-end gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 rounded-[10px] text-muted-foreground"
                      aria-label={`Modifier ${name}`}
                      onClick={() => onEdit(guest)}
                    >
                      <Pencil aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 rounded-[10px] text-muted-foreground hover:bg-red-50 hover:text-destructive"
                      aria-label={`Supprimer ${name}`}
                      onClick={() => onDelete(guest)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Une adresse qui passe à la ligne avant le « @ » plutôt qu'au milieu d'un mot. */
function EmailText({ email }: { email: string }) {
  const at = email.indexOf('@');
  if (at <= 0) return email;
  return (
    <>
      {email.slice(0, at)}
      <wbr />
      {email.slice(at)}
    </>
  );
}

/** Une case à cocher (native : clavier et lecteurs d'écran), avec l'état « une partie » pour l'en-tête. */
function SelectBox({
  label,
  checked,
  indeterminate = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  onChange(): void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked}
      onChange={onChange}
      className="block size-[18px] cursor-pointer accent-[#5a2410]"
    />
  );
}
