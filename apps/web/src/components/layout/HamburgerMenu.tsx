import { useCategories } from '@afro/common';
import { Check, ChevronDown, Globe, LogOut, Menu, Store, UserRound } from 'lucide-react';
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
import { useBelowHeaderOffset } from './useBelowHeaderOffset';

interface HamburgerMenuProps {
  /** Le style du bouton rond (fourni par la navbar : blanc sur la photo, clair ailleurs). */
  triggerClassName: string;
  /** La connexion, avec le retour sur la page en cours (`/connexion?retour=…`). */
  loginUrl: string;
}

/**
 * Le menu Hamburger de la navbar V2. Il dépend de l'état de connexion existant (`useSessionStore`) :
 * - visiteur : le menu déroulant façon Airbnb (`GuestMenu`) : Langue, Devenir prestataire, Se connecter ou s'inscrire
 *   (qui ouvre la modal `AuthModal`) ;
 * - connecté : pour l'instant, le menu latéral avec les pages du site (`SignedInMenu`), en attendant sa propre story.
 * Pour la variante connectée, il suffira de remplacer `SignedInMenu`.
 */
export function HamburgerMenu({ triggerClassName, loginUrl }: HamburgerMenuProps) {
  const user = useSessionStore((state) => state.user);
  return user ? (
    <SignedInMenu triggerClassName={triggerClassName} loginUrl={loginUrl} />
  ) : (
    <GuestMenu triggerClassName={triggerClassName} />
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
function GuestMenu({ triggerClassName }: Pick<HamburgerMenuProps, 'triggerClassName'>) {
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
        {languageOpen && (
          <div
            className="mx-2 mb-1 rounded-xl bg-muted px-4 py-3 text-sm"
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
        )}
        <DropdownMenuSeparator className="mx-3 my-1 bg-border/70" />
        <DropdownMenuItem asChild className={guestItem}>
          <Link to="/devenir-prestataire">
            <Store aria-hidden />
            Devenir prestataire
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="mx-3 my-1 bg-border/70" />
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

/**
 * Le menu d'un compte connecté : le menu latéral avec les pages du site, et « Se déconnecter » en bas.
 * Les espaces (client, prestataire…) s'ouvrent depuis le bouton de profil (`UserMenu`), plus d'ici (07/12/2026).
 */
function SignedInMenu({ triggerClassName, loginUrl }: HamburgerMenuProps) {
  const user = useSessionStore((state) => state.user);
  const navigate = useNavigate();
  // « Se déconnecter » demande une confirmation (comme « Mon compte ») avant de passer par /deconnexion.
  const [confirmOpen, setConfirmOpen] = useState(false);
  const categories = useCategories();
  const mainCategories = categories.data?.filter((category) => !category.parentId) ?? [];
  const [menuOpen, setMenuOpen] = useState(false);
  const signUpUrl = loginUrl.replace('/connexion', '/inscription');

  return (
    <>
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogTrigger aria-label="Ouvrir le menu" className={triggerClassName}>
          <Menu className="size-5" strokeWidth={2} aria-hidden />
        </DialogTrigger>
        <DialogContent className="top-0 right-0 left-auto flex h-dvh w-[min(22rem,calc(100%-3rem))] max-w-none translate-x-0 translate-y-0 flex-col gap-6 overflow-y-auto rounded-none border-0 bg-background p-6 sm:max-w-none">
          <Logo className="h-9 self-start" />
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <DialogDescription className="sr-only">Les pages du site Wenzee</DialogDescription>
          <MobileMenu
            categories={mainCategories}
            signedIn={!!user}
            loginUrl={loginUrl}
            signUpUrl={signUpUrl}
            onNavigate={() => setMenuOpen(false)}
            onSignOut={() => {
              setMenuOpen(false);
              setConfirmOpen(true);
            }}
          />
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

/**
 * Les liens du menu latéral (le hamburger). « Prestataires » (avec ses catégories) est inséré en 2ᵉ position.
 * « Offres & Deals » (page pas encore construite) a laissé sa place à « Favoris » (02/12/2026).
 * « Notre mission » a été retirée du menu (07/12/2026) : la page reste accessible depuis le pied de page.
 */
const LINKS_BEFORE = [{ to: '/', label: 'Accueil', end: true }];
const LINKS_AFTER = [
  { to: '/evenements', label: 'Événements', end: false },
  { to: '/favoris', label: 'Favoris', end: false },
];

interface MobileMenuProps {
  categories: { id: string; slug: string; name: string }[];
  signedIn: boolean;
  loginUrl: string;
  signUpUrl: string;
  onNavigate: () => void;
  /** « Se déconnecter » : ferme le menu et ouvre la confirmation. */
  onSignOut: () => void;
}

/** Le contenu du menu latéral (le hamburger, à toutes les tailles d’écran) : les pages du site. */
function MobileMenu({
  categories,
  signedIn,
  loginUrl,
  signUpUrl,
  onNavigate,
  onSignOut,
}: MobileMenuProps) {
  const itemClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex min-h-12 items-center rounded-md px-3 text-lg font-medium hover:bg-muted',
      isActive && 'bg-muted font-semibold text-primary',
    );
  return (
    <nav aria-label="Navigation principale" className="flex flex-1 flex-col gap-6">
      <ul className="flex flex-col gap-1">
        {LINKS_BEFORE.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={link.end} className={itemClass} onClick={onNavigate}>
              {link.label}
            </NavLink>
          </li>
        ))}
        <li>
          <NavLink to="/recherche" className={itemClass} onClick={onNavigate}>
            Prestataires
          </NavLink>
          <ul className="ml-3 flex flex-col border-l pl-3">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/categories/${category.slug}`}
                  onClick={onNavigate}
                  className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </li>
        {LINKS_AFTER.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={link.end} className={itemClass} onClick={onNavigate}>
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-3">
        {signedIn ? (
          <button
            type="button"
            onClick={onSignOut}
            className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-foreground font-semibold hover:bg-muted"
          >
            <LogOut className="size-5" aria-hidden />
            Se déconnecter
          </button>
        ) : (
          <>
            <Link
              to={loginUrl}
              onClick={onNavigate}
              className="flex h-12 items-center justify-center rounded-full border-2 border-foreground font-semibold"
            >
              Se connecter
            </Link>
            <Link
              to={signUpUrl}
              onClick={onNavigate}
              className="flex h-12 items-center justify-center rounded-full bg-cta font-semibold text-cta-foreground hover:bg-cta-hover"
            >
              S’inscrire
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
