import { useQueryClient } from '@tanstack/react-query';
import { Briefcase, ChevronDown, LogOut, RotateCcw, Settings, Shield, User } from 'lucide-react';
import { useRef, useState } from 'react';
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
import { useSessionStore } from '@/stores/session';

interface UserMenuProps {
  /** Back-office : « Admin », affiché dès 640 px avec une flèche, à la place du prénom. */
  label?: string;
  /**
   * « icon » (navbar V2, barre blanche) : l'avatar seul, dans le même rond de 44 px que le bouton hamburger.
   * Par défaut : l'avatar suivi du prénom (dès 1280 px) ou de `label` (back-office).
   */
  variant?: 'default' | 'icon';
}

/**
 * Le menu du compte connecté : changer d'espace, réinitialiser la démo, se déconnecter.
 */
export function UserMenu({ label, variant = 'default' }: UserMenuProps = {}) {
  const user = useSessionStore((state) => state.user);
  const queryClient = useQueryClient();
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Écart entre le bouton et le panneau. Back-office : l'avatar est à 18 px du bas de la barre (72 px).
  // Navbar V2 : la barre change de hauteur (64 à 84 px selon l'écran et le défilement), donc le rond de 44 px
  // n'est pas toujours à la même distance de son bas : on la mesure à l'ouverture (+ 2 px d'air).
  const [sideOffset, setSideOffset] = useState(variant === 'icon' ? 16 : 18);
  const handleOpenChange = (open: boolean) => {
    if (!open || variant !== 'icon') return;
    const trigger = triggerRef.current;
    const header = trigger?.closest('header');
    if (!trigger || !header) return;
    const gap = header.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom;
    setSideOffset(Math.max(0, Math.ceil(gap)) + 2);
  };

  if (!user) return null;
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;

  return (
    // Non modal, comme le menu « Prestataires » : un menu modal bloque le défilement de la page et retire la
    // barre de défilement, ce qui décalait la page (et la navbar) à l'ouverture.
    <DropdownMenu modal={false} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger ref={triggerRef} asChild>
        {variant === 'icon' ? (
          <button
            type="button"
            aria-label={`Menu de ${user.firstName}`}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-white transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-white data-[state=open]:bg-muted"
          >
            <Avatar className="size-9">
              {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
              <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
            </Avatar>
          </button>
        ) : (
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
        )}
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
          <DropdownMenuItem asChild>
            <Link to="/espace/demandes">
              <User /> Mon espace client
            </Link>
          </DropdownMenuItem>
          {user.roles.includes('provider') && (
            <DropdownMenuItem asChild>
              <Link to="/pro">
                <Briefcase /> Mon espace prestataire
              </Link>
            </DropdownMenuItem>
          )}
          {user.roles.includes('admin') && (
            <DropdownMenuItem asChild>
              <Link to="/admin">
                <Shield /> Administration
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link to="/espace/compte">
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
