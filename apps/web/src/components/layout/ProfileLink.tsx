import { Link } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { accountUrlFor } from '@/features/auth/lib/areaAccess';
import { useSessionStore } from '@/stores/session';

/**
 * L'avatar de la navbar V2, à côté du Hamburger, une fois connecté : un lien direct vers « Mon compte », dans
 * l'espace du compte (`/espace/compte` pour un client, `/pro/compte` pour un prestataire, V2-1a),
 * sans menu intermédiaire (demande de Mouss, 07/12/2026). Même rond de 44 px que le bouton Hamburger.
 * Dans les espaces (client, pro, admin), la barre garde le menu du compte (`UserMenu`) pour changer d'espace.
 */
export function ProfileLink() {
  const user = useSessionStore((state) => state.user);
  if (!user) return null;
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;

  return (
    <Link
      to={accountUrlFor(user)}
      aria-label={`Profil de ${user.firstName}`}
      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-white transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-white"
    >
      <Avatar className="size-9">
        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
      </Avatar>
    </Link>
  );
}
