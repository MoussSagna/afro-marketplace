import { UserRound } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'motion/react';
import { useCallback, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Logo } from '@/components/Logo';
import {
  CompactSearch,
  ExpandedSearch,
} from '@/features/search/components/guided-search/HeaderSearch';
import { MobileSearch } from '@/features/search/components/guided-search/MobileSearch';
import { useHeroSearchInView, type SearchStep } from '@/features/search/lib/searchDraft';
import { useIsPhone } from '@/hooks/useIsPhone';
import { useScrollHeader } from '@/hooks/useScrollHeader';
import { cn } from '@/lib/utils';
import { useAuthModalStore } from '@/stores/authModal';
import { useSessionStore } from '@/stores/session';
import { usePhoneNavbarStore } from '@/stores/phoneNavbar';
import { HamburgerMenu } from './HamburgerMenu';
import { MobileTabBar } from './MobileTabBar';
import { PhoneFallbackHeader } from './PhoneFallbackHeader';
import { hasTabBar } from './mobileTabs';
import { ProfileLink } from './ProfileLink';
import { UserMenu } from './UserMenu';

/** Anneau de focus sur la barre blanche. */
const focusRing =
  'outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-white';
/** Anneau de focus sur la barre brune du back-office. */
const focusRingDark =
  'outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-foreground';

/** Les deux boutons ronds de droite (Profil, Hamburger) : même taille, même survol, même focus. */
function iconButton(onPhoto: boolean) {
  return cn(
    'flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors',
    onPhoto
      ? 'border-white/60 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 active:bg-white/20'
      : 'border-border bg-white text-foreground hover:bg-muted active:bg-muted',
    focusRing,
  );
}

interface NavbarProps {
  /**
   * Accueil et fiche prestataire : la barre flotte au-dessus de la photo plein écran (position fixe).
   * Ailleurs (faux) : collée en haut de la page (position collante).
   */
  overlay?: boolean;
  /**
   * Accueil seulement : la recherche compacte de l'en-tête, quand celle du hero n'est plus visible.
   * (Une page à photo plein écran, comme la fiche prestataire, a `overlay` sans la recherche.)
   */
  withSearch?: boolean;
  /** Petit badge à côté du logo (« Espace pro », « Admin »). */
  spaceLabel?: string;
  /** Actions propres à un espace (bascule client ↔ prestataire…). */
  children?: ReactNode;
  /**
   * Back-office (admin) : barre d'application brune, compacte et toujours visible, sans menu hamburger
   * (l'espace a son propre menu latéral), sans animation au défilement. Inchangée par la V2.
   */
  appShell?: boolean;
  /** Avant le logo (back-office : le bouton qui ouvre le menu latéral sur téléphone et tablette). */
  leading?: ReactNode;
  /** Le nom affiché à côté de l'avatar du menu du compte (back-office : « Admin »). */
  accountLabel?: string;
  /**
   * La barre d'onglets du bas sur téléphone (celle de l'app mobile). Vrai par défaut. Un prestataire l'a dans son
   * espace (`/pro`, onglets du mode pro) ; ailleurs (pages publiques), il garde la navbar du haut.
   */
  tabBar?: boolean;
  /**
   * Masque la barre du haut à partir de 768 px (espace pro : le menu latéral `ProSidebar` porte le logo et les
   * liens). Sur téléphone, rien ne change : barre d'onglets du bas et en-tête de secours.
   */
  hideFromTablet?: boolean;
  /** Masque la barre du haut à partir de 1024 px (back-office : le menu latéral `AdminSidebar` la remplace). */
  hideFromDesktop?: boolean;
}

/**
 * La navbar du site (V2, 06/12/2026) : toute la largeur de l'écran, transparente en haut de la page,
 * fond blanc et ombre légère dès qu'on défile. Sur une photo plein écran (`overlay`, tant qu'elle est
 * transparente) : logo clair et boutons blancs, pour rester lisibles.
 * - À gauche : le logo Wenzee (et le badge de l'espace) ;
 * - à droite : l’icône Profil (le menu du compte une fois connecté, sinon la modal `AuthModal`)
 *   et l'icône Hamburger (`HamburgerMenu` : menu déroulant pour un visiteur, menu latéral une fois connecté).
 * Rien au centre, sauf sur l'accueil : la recherche compacte quand celle du hero est sortie de l'écran.
 * Sur téléphone (moins de 768 px), comme dans l'app mobile : la barre d'onglets en verre en bas (`MobileTabBar`)
 * et plus de barre en haut, sauf sur les pages sans onglets (demande de devis, conversation, événement).
 * Espace prestataire (`/pro`, 15/12/2026) : pareil, avec les onglets du mode pro de l'app.
 * La fiche prestataire non plus : elle a son propre en-tête sur téléphone (`useHidePhoneNavbar`).
 *
 * Animations au défilement (inchangées) :
 * - la barre se compacte (moins haute, logo plus petit) dès qu'on quitte le haut de la page ;
 * - elle glisse hors de l'écran quand on descend, et revient dès qu'on remonte ;
 * - un fin trait orange, en bas de la barre, montre où l'on en est dans la page.
 * Elle reste visible si un de ses éléments a le focus clavier ou si un de ses menus est ouvert.
 * Avec « réduire les animations », elle ne se cache jamais et ne glisse pas.
 */
export function Navbar({
  overlay = false,
  withSearch = false,
  spaceLabel,
  children,
  appShell = false,
  leading,
  accountLabel,
  tabBar = true,
  hideFromTablet = false,
  hideFromDesktop = false,
}: NavbarProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const scrollState = useScrollHeader({ canHide: !reduceMotion && !appShell });
  // Back-office : ni compactage ni disparition au défilement (le menu latéral se cale dessous).
  const scrolled = scrollState.scrolled && !appShell;
  const hidden = scrollState.hidden && !appShell;
  // Progression dans la page, de 0 à 1 : la largeur du trait orange.
  const { scrollYProgress } = useScroll();
  const user = useSessionStore((state) => state.user);
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);
  const heroSearchInView = useHeroSearchInView((state) => state.inView);
  // La recherche de l'en-tête : seulement sur l'accueil, quand celle du hero n'est plus visible.
  const showSearch = withSearch && !heroSearchInView;
  const [searchStep, setSearchStep] = useState<SearchStep | null>(null);
  const closeSearch = useCallback(() => setSearchStep(null), []);
  const searchOpen = showSearch && searchStep !== null;
  const location = useLocation();
  // Téléphone, côté client et visiteur : plus de barre en haut, nulle part (demande de Mouss, 10/12/2026), comme
  // dans l'app mobile : la barre d'onglets du bas, ou l'en-tête de la page (`MobilePageHeader`).
  // Un prestataire aussi, dans son espace (`/pro`, 15/12/2026) ; ailleurs il garde la barre du haut, comme le
  // back-office (son tiroir).
  const isProvider = user?.accountType === 'provider';
  const inProSpace = /^\/pro(\/|$)/.test(location.pathname);
  const tabSide = isProvider ? 'provider' : 'client';
  const clientSide = !appShell && tabBar && (!isProvider || inProSpace);
  const showsTabBar = clientSide && hasTabBar(location.pathname, tabSide);
  // Une page avec son propre en-tête (fiche prestataire, « Mon événement »…) masque aussi la barre du haut.
  const pageHeaderOnPhone = usePhoneNavbarStore((state) => state.requests > 0);
  // Ni onglets ni en-tête de page : un en-tête de secours avec « Retour » (sinon, aucune navigation).
  const isPhone = useIsPhone();
  const needsFallbackHeader = isPhone && clientSide && !showsTabBar && !pageHeaderOnPhone;
  // Transparente en haut de la page, fond blanc dès qu'on défile (le back-office garde sa barre brune).
  const solid = scrolled || searchOpen;
  const onPhoto = overlay && !solid;

  return (
    <>
      <header
        data-scrolled={overlay ? scrolled : undefined}
        data-hidden={hidden}
        data-search-open={searchOpen || undefined}
        className={cn(
          'inset-x-0 top-0 z-40 transition-[translate] duration-300 ease-out motion-reduce:transition-none',
          // Cachée en descendant… sauf si le clavier est dedans ou si un de ses menus est ouvert.
          hidden &&
            '-translate-y-full focus-within:translate-y-0 has-[[data-state=open]]:translate-y-0',
          overlay ? 'fixed' : 'sticky',
          (clientSide || pageHeaderOnPhone) && 'max-md:hidden',
          hideFromTablet && 'md:hidden',
          hideFromDesktop && 'lg:hidden',
          appShell
            ? 'bg-foreground/95 text-white shadow-pop backdrop-blur-md backdrop-saturate-150'
            : [
                'transition-[translate,background-color,box-shadow]',
                solid
                  ? 'bg-white text-foreground shadow-[0_8px_24px_rgba(43,26,18,0.08)]'
                  : 'bg-transparent',
                onPhoto ? 'text-white' : 'text-foreground',
              ],
        )}
      >
        <div
          data-testid={appShell ? undefined : 'navbar-bar'}
          className={cn(
            'relative mx-auto flex items-center justify-between gap-4 transition-[height] duration-300 motion-reduce:transition-none',
            appShell
              ? 'h-16 max-w-none px-4 sm:px-5 lg:h-[72px] lg:pr-8 lg:pl-9 2xl:px-10'
              : [
                  'max-w-[1800px] px-4 sm:px-6 lg:px-8 2xl:px-[4.2vw]',
                  scrolled ? 'h-16 lg:h-[72px]' : 'h-[72px] lg:h-[84px]',
                ],
          )}
        >
          <div className="flex shrink-0 items-center gap-2">
            {leading}
            <Link
              // Prestataire (V2-1a) : le logo mène à son tableau de bord, pas à l'accueil du côté client.
              to={isProvider ? '/pro' : '/'}
              aria-label="Wenzee, accueil"
              className={cn('rounded-md', appShell ? focusRingDark : focusRing)}
            >
              <Logo
                variant={appShell || onPhoto ? 'light' : 'default'}
                className={cn(
                  'transition-[height] duration-300 motion-reduce:transition-none',
                  appShell
                    ? 'h-8 sm:h-10 2xl:h-10'
                    : scrolled
                      ? 'h-8 sm:h-9 2xl:h-10'
                      : 'h-9 sm:h-10 2xl:h-12',
                )}
              />
            </Link>
            {spaceLabel && (
              <span
                className={cn(
                  'hidden rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap sm:inline-flex',
                  appShell
                    ? 'ml-5 bg-white/15 px-3.5 py-1.5 text-[15px] font-medium text-white'
                    : onPhoto
                      ? 'bg-white/15 text-white'
                      : 'bg-muted text-foreground',
                )}
              >
                {spaceLabel}
              </span>
            )}
          </div>

          {/* Recherche compacte (accueil, grand écran) : posée au centre une fois celle du hero sortie de l'écran. */}
          <AnimatePresence>
            {showSearch && !searchOpen && (
              <motion.div
                key="compact-search"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6 }}
                transition={{ duration: reduceMotion ? 0 : 0.22 }}
                className="absolute left-1/2 hidden -translate-x-1/2 lg:block"
              >
                <CompactSearch onOpen={setSearchStep} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2 sm:gap-3">
            {showSearch && <MobileSearch trigger="icon" className="lg:hidden" />}
            {children}
            {appShell ? (
              <UserMenu label={accountLabel} />
            ) : (
              <>
                {/* Profil : un lien direct vers « Mon compte » une fois connecté, sinon la modal « Se connecter ou s'inscrire ». */}
                {user ? (
                  <ProfileLink />
                ) : (
                  <button
                    type="button"
                    aria-label="Se connecter"
                    aria-haspopup="dialog"
                    onClick={(event) => openAuthModal({ returnFocusTo: event.currentTarget })}
                    className={iconButton(onPhoto)}
                  >
                    <UserRound className="size-5" strokeWidth={2} aria-hidden />
                  </button>
                )}
                <HamburgerMenu triggerClassName={iconButton(onPhoto)} />
              </>
            )}
          </div>
        </div>
        {showSearch &&
          (overlay ? (
            <ExpandedSearch step={searchStep} onClose={closeSearch} />
          ) : (
            // Barre collante (accueil en feed) : la grande recherche se déplie PAR-DESSUS la page, sous la barre.
            // Dans le flux, elle agrandirait la barre et pousserait la page : le navigateur corrigerait le
            // défilement, et la recherche, qui se ferme au défilement, se refermerait aussitôt.
            <div
              data-testid="expanded-search-layer"
              className={cn(
                'absolute inset-x-0 top-full',
                searchOpen && 'bg-white shadow-[0_8px_24px_rgba(43,26,18,0.08)]',
              )}
            >
              <ExpandedSearch step={searchStep} onClose={closeSearch} floating />
            </div>
          ))}
        {/* Fil de lecture : visible dès qu'on a quitté le haut de la page. */}
        {!appShell && (
          <motion.div
            aria-hidden
            data-testid="scroll-progress"
            className={cn(
              'absolute inset-x-0 bottom-0 h-[3px] origin-left bg-cta transition-opacity duration-300',
              // Masqué pendant que la grande recherche est ouverte par-dessus la page (barre collante) :
              // il passerait entre la barre et la recherche.
              scrolled && !(searchOpen && !overlay) ? 'opacity-100' : 'opacity-0',
            )}
            style={{ scaleX: scrollYProgress }}
          />
        )}
      </header>
      {showsTabBar && <MobileTabBar side={tabSide} />}
      {needsFallbackHeader && <PhoneFallbackHeader home={isProvider ? '/pro' : '/'} />}
    </>
  );
}
