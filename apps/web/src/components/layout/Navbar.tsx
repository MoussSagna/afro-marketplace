import { useCategories } from '@afro/common';
import { Menu, UserRound } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'motion/react';
import { useCallback, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Logo } from '@/components/Logo';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  CompactSearch,
  ExpandedSearch,
} from '@/features/search/components/guided-search/HeaderSearch';
import { MobileSearch } from '@/features/search/components/guided-search/MobileSearch';
import { useHeroSearchInView, type SearchStep } from '@/features/search/lib/searchDraft';
import { useScrollHeader } from '@/hooks/useScrollHeader';
import { cn } from '@/lib/utils';
import { SPACE_HOME, useSessionStore } from '@/stores/session';
import { MobileTabBar } from './MobileTabBar';
import { UserMenu } from './UserMenu';

/**
 * Les liens du menu latéral (le hamburger). « Prestataires » (avec ses catégories) est inséré en 2ᵉ position.
 * « Offres & Deals » (page pas encore construite) a laissé sa place à « Favoris » (02/12/2026).
 */
const LINKS_BEFORE = [{ to: '/', label: 'Accueil', end: true }];
const LINKS_AFTER = [
  { to: '/evenements', label: 'Événements', end: false },
  { to: '/favoris', label: 'Favoris', end: false },
  { to: '/comment-ca-marche', label: 'Notre mission', end: false },
];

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
   * La barre d'onglets du bas sur téléphone (celle de l'app mobile). Vrai par défaut ;
   * faux dans l'espace pro (les onglets sont ceux du client).
   */
  tabBar?: boolean;
}

/**
 * La navbar du site (V2, 06/12/2026) : toute la largeur de l'écran, transparente en haut de la page,
 * fond blanc et ombre légère dès qu'on défile. Sur une photo plein écran (`overlay`, tant qu'elle est
 * transparente) : logo clair et boutons blancs, pour rester lisibles.
 * - À gauche : le logo Wenzee (et le badge de l'espace) ;
 * - à droite : l'icône Profil (le menu du compte une fois connecté, sinon « Se connecter »)
 *   et l'icône Hamburger (le menu latéral avec les pages du site).
 * Rien au centre, sauf sur l'accueil : la recherche compacte quand celle du hero est sortie de l'écran.
 * Sur téléphone (moins de 768 px), la barre d'onglets en verre de l'app mobile s'ajoute en bas (`MobileTabBar`).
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
}: NavbarProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const scrollState = useScrollHeader({ canHide: !reduceMotion && !appShell });
  // Back-office : ni compactage ni disparition au défilement (le menu latéral se cale dessous).
  const scrolled = scrollState.scrolled && !appShell;
  const hidden = scrollState.hidden && !appShell;
  // Progression dans la page, de 0 à 1 : la largeur du trait orange.
  const { scrollYProgress } = useScroll();
  const user = useSessionStore((state) => state.user);
  const lastSpace = useSessionStore((state) => state.lastSpace);
  const categories = useCategories();
  const mainCategories = categories.data?.filter((category) => !category.parentId) ?? [];
  const [menuOpen, setMenuOpen] = useState(false);
  const heroSearchInView = useHeroSearchInView((state) => state.inView);
  // La recherche de l'en-tête : seulement sur l'accueil, quand celle du hero n'est plus visible.
  const showSearch = withSearch && !heroSearchInView;
  const [searchStep, setSearchStep] = useState<SearchStep | null>(null);
  const closeSearch = useCallback(() => setSearchStep(null), []);
  const searchOpen = showSearch && searchStep !== null;
  const location = useLocation();
  // Se connecter depuis une page : on y revient ensuite (pas depuis l'accueil : on arrive dans son espace).
  const here = location.pathname + location.search;
  const loginUrl = here === '/' ? '/connexion' : `/connexion?retour=${encodeURIComponent(here)}`;
  const signUpUrl = loginUrl.replace('/connexion', '/inscription');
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
              to="/"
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
                {/* Profil : le menu du compte une fois connecté, sinon la page de connexion. */}
                {user ? (
                  <UserMenu variant="icon" />
                ) : (
                  <Link to={loginUrl} aria-label="Se connecter" className={iconButton(onPhoto)}>
                    <UserRound className="size-5" strokeWidth={2} aria-hidden />
                  </Link>
                )}
                <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
                  <DialogTrigger aria-label="Ouvrir le menu" className={iconButton(onPhoto)}>
                    <Menu className="size-5" strokeWidth={2} aria-hidden />
                  </DialogTrigger>
                  <DialogContent className="top-0 right-0 left-auto flex h-dvh w-[min(22rem,calc(100%-3rem))] max-w-none translate-x-0 translate-y-0 flex-col gap-6 overflow-y-auto rounded-none border-0 bg-background p-6 sm:max-w-none">
                    <Logo className="h-9 self-start" />
                    <DialogTitle className="sr-only">Menu</DialogTitle>
                    <DialogDescription className="sr-only">
                      Les pages du site Wenzee
                    </DialogDescription>
                    <MobileMenu
                      categories={mainCategories}
                      signedIn={!!user}
                      spaceHome={SPACE_HOME[lastSpace]}
                      loginUrl={loginUrl}
                      signUpUrl={signUpUrl}
                      onNavigate={() => setMenuOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </div>
        {showSearch && <ExpandedSearch step={searchStep} onClose={closeSearch} />}
        {/* Fil de lecture : visible dès qu'on a quitté le haut de la page. */}
        {!appShell && (
          <motion.div
            aria-hidden
            data-testid="scroll-progress"
            className={cn(
              'absolute inset-x-0 bottom-0 h-[3px] origin-left bg-cta transition-opacity duration-300',
              scrolled ? 'opacity-100' : 'opacity-0',
            )}
            style={{ scaleX: scrollYProgress }}
          />
        )}
      </header>
      {!appShell && tabBar && <MobileTabBar />}
    </>
  );
}

interface MobileMenuProps {
  categories: { id: string; slug: string; name: string }[];
  signedIn: boolean;
  spaceHome: string;
  loginUrl: string;
  signUpUrl: string;
  onNavigate: () => void;
}

/** Le contenu du menu latéral (le hamburger, à toutes les tailles d’écran) : les pages du site. */
function MobileMenu({
  categories,
  signedIn,
  spaceHome,
  loginUrl,
  signUpUrl,
  onNavigate,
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
          <Link
            to={spaceHome}
            onClick={onNavigate}
            className="flex h-12 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
          >
            Mon espace
          </Link>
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
