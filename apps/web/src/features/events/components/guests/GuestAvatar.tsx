import type { EventGuest } from '@afro/common';
import { cn } from '@/lib/utils';
import { guestInitials } from '../../lib/guestList';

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

/** Les initiales de l'invité dans un rond coloré (tableau, cartes, fiche). */
export function GuestAvatar({ guest, className }: { guest: EventGuest; className?: string }) {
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
