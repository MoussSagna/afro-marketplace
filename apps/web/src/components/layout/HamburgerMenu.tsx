import {
  Bell,
  CalendarDays,
  FileText,
  LayoutDashboard,
  MessageCircle,
  Check,
  ChevronDown,
  Globe,
  Heart,
  LogOut,
  Menu,
  Search,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { badgeLabel, useUnreadCount } from '@afro/common';
import { useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Logo } from '@/components/Logo';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useAuthModalStore } from '@/stores/authModal';
import { useSessionStore } from '@/stores/session';
import { accountUrlFor } from '@/features/auth/lib/areaAccess';
import { useBelowHeaderOffset } from './useBelowHeaderOffset';

interface HamburgerMenuProps {
  /** Le style du bouton rond (fourni par la navbar : blanc sur la photo, clair ailleurs). */
  triggerClassName: string;
}

/**
 * Le menu Hamburger de la navbar V2. Il dépend de l'état de connexion existant (`useSessionStore`) :
 * - visiteur : le menu déroulant façon Airbnb (`GuestMenu`) : Langue, Devenir prestataire, Se connecter ou s'inscrire
 *   (qui ouvre la modal `AuthModal`) ;
 * - client connecté : le menu latéral (`SignedInMenu`) : Recherche, Favoris, Événements, Profil | Notifications,
 *   Langue | Se déconnecter (en rouge, avec confirmation) ;
 * - prestataire connecté (V2-1a) : le même menu avec les pages de son espace pro (tableau de bord, demandes, agenda,
 *   messages, profil, compte), sans rien du côté client.
 */
export function HamburgerMenu({ triggerClassName }: HamburgerMenuProps) {
  const user = useSessionStore((state) => state.user);
  return user ? (
    <SignedInMenu triggerClassName={triggerClassName} />
  ) : (
    <GuestMenu triggerClassName={triggerClassName} />
  );
}

/** Le trait fin entre deux groupes d'entrées, le même dans les deux menus (celui de `DropdownMenuSeparator`). */
const SEPARATOR = 'mx-3 my-1 h-px shrink-0 bg-border/70';

/** « Langue » déplié : le site n'existe qu'en français (pas de sélecteur à réutiliser). */
function LanguagePanel({ className }: { className?: string }) {
  return (
    <div
      className={cn('rounded-xl bg-muted px-4 py-3 text-sm', className)}
      data-testid="language-panel"
    >
      <p className="flex items-center justify-between font-semibold">
        Français
        <Check className="size-4 text-ochre" aria-label="langue actuelle" />
      </p>
      <p className="mt-1 text-muted-foreground">
        Le site est disponible en français uniquement pour l’instant.
      </p>
    </div>
  );
}

/** Une entrée du menu visiteur : icône Lucide, libellé, et un détail à droite si besoin. */
const guestItem = cn(
  'flex min-h-14 cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 text-[15px] font-medium text-foreground',
  'outline-none focus:bg-muted data-[highlighted]:bg-muted [&_svg]:size-5 [&_svg]:text-foreground',
);

/**
 * Le menu d'un visiteur (non connecté) : un menu déroulant blanc, sous le bouton, aligné à droite.
 * Radix (`DropdownMenu`) gère l'ouverture au clic, la fermeture au 2ᵉ clic, au clic extérieur et avec Échap,
 * le clavier (flèches) et le focus ; l'animation (fondu + léger zoom) vient de `tw-animate-css` et se coupe
 * avec « réduire les animations ».
 */
function GuestMenu({ triggerClassName }: HamburgerMenuProps) {
  // « Langue » : le site n'existe qu'en français (pas de sélecteur à réutiliser) ; l'entrée déplie l'information.
  const [languageOpen, setLanguageOpen] = useState(false);
  // Le panneau s'ouvre sous la barre, comme le menu du compte.
  const { triggerRef, sideOffset, measure } = useBelowHeaderOffset(16);
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);
  const openingModal = useRef(false);

  return (
    // Non modal : un menu modal bloque le défilement et retire la barre de défilement (la page se décalait).
    <DropdownMenu
      modal={false}
      onOpenChange={(open) => {
        measure(open);
        if (!open) setLanguageOpen(false);
      }}
    >
      <DropdownMenuTrigger
        ref={triggerRef}
        aria-label="Ouvrir le menu"
        className={triggerClassName}
      >
        <Menu className="size-5" strokeWidth={2} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(event) => {
          // La modal vient de s'ouvrir : le menu ne reprend pas le focus qu'elle a pris.
          if (openingModal.current) event.preventDefault();
          openingModal.current = false;
        }}
        align="end"
        sideOffset={sideOffset}
        collisionPadding={16}
        className="w-[min(340px,calc(100vw-2rem))] rounded-[18px] border-border/70 bg-white p-2 shadow-[0_12px_32px_rgba(43,26,18,0.14)] motion-reduce:animate-none"
      >
        <DropdownMenuItem
          className={guestItem}
          aria-expanded={languageOpen}
          onSelect={(event) => {
            event.preventDefault(); // le menu reste ouvert : on déplie la langue
            setLanguageOpen((open) => !open);
          }}
        >
          <Globe aria-hidden />
          <span className="flex-1">Langue</span>
          <span className="text-sm font-normal text-muted-foreground">Français</span>
          <ChevronDown
            aria-hidden
            className={cn(
              'transition-transform motion-reduce:transition-none',
              languageOpen && 'rotate-180',
            )}
          />
        </DropdownMenuItem>
        {languageOpen && <LanguagePanel className="mx-2 mb-1" />}
        <DropdownMenuSeparator className={SEPARATOR} />
        <DropdownMenuItem asChild className={guestItem}>
          <Link to="/devenir-prestataire">
            <Store aria-hidden />
            Devenir prestataire
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className={SEPARATOR} />
        <DropdownMenuItem
          className={guestItem}
          aria-haspopup="dialog"
          onSelect={() => {
            // La modal « Se connecter ou s'inscrire » ; à sa fermeture, le focus revient au bouton du menu.
            openingModal.current = true;
            openAuthModal({ returnFocusTo: triggerRef.current });
          }}
        >
          <UserRound aria-hidden />
          Se connecter ou s’inscrire
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type MenuPage = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  /** true : la pastille des messages non lus à droite du libellé. */
  unread?: boolean;
};

/**
 * Les pages du menu d'un CLIENT, dans l'ordre de la barre d'onglets de l'app (« Recherche » = l'accueil du site).
 * « Messages » y est depuis le 20/12/2026 (choix de Mouss) : la messagerie n'est plus un onglet de l'espace client.
 */
const CLIENT_PAGES: MenuPage[] = [
  { to: '/', label: 'Recherche', icon: Search, end: true },
  { to: '/favoris', label: 'Favoris', icon: Heart },
  { to: '/evenements', label: 'Événements', icon: CalendarDays, end: true },
  { to: '/espace/messages', label: 'Messages', icon: MessageCircle, unread: true },
  { to: '/espace/compte', label: 'Profil', icon: UserRound, end: true },
];

/** Les pages du menu d'un PRESTATAIRE (V2-1a) : son espace pro seulement. */
const PRO_PAGES: MenuPage[] = [
  { to: '/pro', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/pro/demandes', label: 'Demandes reçues', icon: FileText },
  { to: '/pro/agenda', label: 'Agenda', icon: CalendarDays },
  { to: '/pro/messages', label: 'Messages', icon: MessageCircle, unread: true },
  { to: '/pro/profil', label: 'Mon profil', icon: Store },
  { to: '/pro/compte', label: 'Mon compte', icon: UserRound, end: true },
];

/** Une entrée du menu connecté : icône Lucide et libellé, 48 px de haut. */
const signedInItem =
  'flex min-h-12 w-full items-center gap-3.5 rounded-xl px-3 text-left text-lg font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring [&_svg]:size-5 [&_svg]:shrink-0';

/**
 * Le menu d'un compte connecté (08/12/2026) : un menu latéral, à droite.
 * - Recherche, Favoris, Événements, Messages (avec la pastille des non-lus), Profil (« Mon compte ») ;
 * - séparateur ; Notifications (la rubrique de « Mon compte »), Langue (déplie l'information) ;
 * - tout en bas du menu : séparateur ; « Se déconnecter », en rouge (token `destructive` du thème), qui demande
 *   une confirmation.
 * Les espaces (client, prestataire…) s'ouvrent depuis le bouton de profil, plus d'ici (07/12/2026).
 */
function SignedInMenu({ triggerClassName }: HamburgerMenuProps) {
  const navigate = useNavigate();
  const user = useSessionStore((state) => state.user);
  // V2-1a : chaque type de compte ne voit que son côté.
  const isProvider = user?.accountType === 'provider';
  const pages = isProvider ? PRO_PAGES : CLIENT_PAGES;
  const unread = useUnreadCount(isProvider ? 'provider' : 'client');
  // « Notifications » : la rubrique de « Mon compte » qui règle les notifications.
  const notificationsUrl = `${user ? accountUrlFor(user) : '/espace/compte'}?rubrique=notifications`;
  // « Se déconnecter » demande une confirmation (comme « Mon compte ») avant de passer par /deconnexion.
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <>
      <Dialog
        open={menuOpen}
        onOpenChange={(open) => {
          setMenuOpen(open);
          if (!open) setLanguageOpen(false);
        }}
      >
        <DialogTrigger aria-label="Ouvrir le menu" className={triggerClassName}>
          <Menu className="size-5" strokeWidth={2} aria-hidden />
        </DialogTrigger>
        <DialogContent className="top-0 right-0 left-auto flex h-dvh w-[min(22rem,calc(100%-3rem))] max-w-none translate-x-0 translate-y-0 flex-col gap-6 overflow-y-auto rounded-none border-0 bg-background p-6 sm:max-w-none">
          <Logo className="h-9 self-start" />
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <DialogDescription className="sr-only">Les pages du site Wenzee</DialogDescription>
          <nav aria-label="Navigation principale" className="flex flex-1 flex-col gap-2">
            <ul className="flex flex-col gap-1">
              {pages.map(({ to, label, icon: Icon, end, unread: withUnread }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(signedInItem, isActive && 'bg-muted font-semibold text-primary')
                    }
                  >
                    <Icon aria-hidden />
                    <span className="flex-1">{label}</span>
                    {withUnread && unread > 0 && (
                      <span
                        data-testid="menu-unread"
                        className="flex h-6 min-w-6 items-center justify-center rounded-full bg-cta px-1.5 text-sm font-semibold text-cta-foreground"
                      >
                        {badgeLabel(unread)}
                        <span className="sr-only"> non lu{unread > 1 ? 's' : ''}</span>
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div role="separator" aria-orientation="horizontal" className={SEPARATOR} />
            <ul className="flex flex-col gap-1">
              <li>
                <Link to={notificationsUrl} onClick={close} className={signedInItem}>
                  <Bell aria-hidden />
                  Notifications
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  aria-expanded={languageOpen}
                  onClick={() => setLanguageOpen((open) => !open)}
                  className={signedInItem}
                >
                  <Globe aria-hidden />
                  <span className="flex-1">Langue</span>
                  <span className="text-sm font-normal text-muted-foreground">Français</span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      'transition-transform motion-reduce:transition-none',
                      languageOpen && 'rotate-180',
                    )}
                  />
                </button>
                {languageOpen && <LanguagePanel className="mt-1" />}
              </li>
            </ul>
            {/* Tout en bas du menu. */}
            <div className="mt-auto flex flex-col gap-2">
              <div role="separator" aria-orientation="horizontal" className={SEPARATOR} />
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  close();
                  setConfirmOpen(true);
                }}
                className={cn(signedInItem, 'text-destructive hover:bg-destructive/10')}
              >
                <LogOut aria-hidden />
                Se déconnecter
              </button>
            </div>
          </nav>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        icon={LogOut}
        title="Se déconnecter ?"
        description="Vous devrez vous reconnecter pour retrouver vos demandes et vos messages."
        confirmLabel="Se déconnecter"
        onConfirm={() => {
          setConfirmOpen(false);
          void navigate('/deconnexion');
        }}
      />
    </>
  );
}
