import { useQueryClient } from '@tanstack/react-query';
import { Briefcase, ChevronDown, LogOut, RotateCcw, Settings, Shield, User } from 'lucide-react';
import { Link } from 'react-router';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { resetDemoData, USES_MOCKS } from '@/lib/resetDemoData';
import { accountUrlFor } from '@/features/auth/lib/areaAccess';
import { useSessionStore } from '@/stores/session';
import { useBelowHeaderOffset } from './useBelowHeaderOffset';

interface UserMenuProps {
  /** Back-office : « Admin », affiché dès 640 px avec une flèche, à la place du prénom. */
  label?: string;
}

/**
 * Le menu du compte connecté : changer d'espace, réinitialiser la démo, se déconnecter.
 */
export function UserMenu({ label }: UserMenuProps = {}) {
  const user = useSessionStore((state) => state.user);
  const queryClient = useQueryClient();
  // Écart entre le bouton et le panneau : l'avatar est à 18 px du bas de la barre des espaces, fixe.
  const { triggerRef, sideOffset, measure: handleOpenChange } = useBelowHeaderOffset(18, false);

  if (!user) return null;
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;

  return (
    // Non modal, comme le menu « Prestataires » : un menu modal bloque le défilement de la page et retire la
    // barre de défilement, ce qui décalait la page (et la navbar) à l'ouverture.
    <DropdownMenu modal={false} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger ref={triggerRef} asChild>
        <Button variant="ghost" className="gap-2 px-2" aria-label={`Menu de ${user.firstName}`}>
          <Avatar className={label ? 'size-10 sm:size-11' : undefined}>
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
            <AvatarFallback
              className={label ? 'bg-background font-semibold text-foreground' : undefined}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          {label ? (
            <>
              <span className="hidden text-lg font-semibold sm:inline">{label}</span>
              <ChevronDown className="hidden size-5 opacity-90 sm:block" aria-hidden />
            </>
          ) : (
            // Le prénom à partir de 1280 px : la navbar tient sur une ligne même dans les espaces.
            <span className="hidden xl:inline">{user.firstName}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      {/* Le panneau s'ouvre toujours sous la barre, sans la chevaucher (voir `sideOffset`). */}
      <DropdownMenuContent
        align="end"
        sideOffset={sideOffset}
        collisionPadding={12}
        className="w-60 rounded-xl p-2"
      >
        <DropdownMenuLabel>
          {user.firstName} {user.lastName}
          <span className="block text-xs font-normal text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {/* V2-1a : l'espace du compte seulement (client OU prestataire). */}
          {user.accountType === 'provider' ? (
            <DropdownMenuItem asChild>
              <Link to="/pro">
                <Briefcase /> Mon espace prestataire
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild>
              <Link to="/espace/demandes">
                <User /> Mon espace client
              </Link>
            </DropdownMenuItem>
          )}
          {user.isAdmin && (
            <DropdownMenuItem asChild>
              <Link to="/admin">
                <Shield /> Administration
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link to={accountUrlFor(user)}>
              <Settings /> Mon compte
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {USES_MOCKS && (
          <DropdownMenuItem onSelect={() => void resetDemoData(queryClient)}>
            <RotateCcw /> Réinitialiser les données de démo
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link to="/deconnexion">
            <LogOut /> Se déconnecter
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
