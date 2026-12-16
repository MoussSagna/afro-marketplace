import { useMyProviderProfile, useProviderDashboard, useUnreadCount } from '@afro/common';
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Eye,
  FileText,
  House,
  MessageCircle,
  Rocket,
  Star,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { Link, NavLink, useMatch, useResolvedPath } from 'react-router';
import { Logo } from '@/components/Logo';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useProSidebarStore } from '@/stores/proSidebar';

interface Item {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
  /** Le sens de la pastille, pour les lecteurs d'écran (« 3 à traiter »). */
  badgeHint?: string;
}

/** La durée des animations du menu (largeur, libellés, bloc du bas) : 250 ms. */
const ANIM = 'duration-250 ease-out motion-reduce:transition-none';

/**
 * Une ligne du menu. Le padding (16 px) ne change pas entre les deux états : réduit à 76 px, l'icône tombe
 * pile au centre, sans bouger pendant l'animation.
 */
const ITEM =
  'relative flex min-h-12 items-center gap-3.5 rounded-[14px] px-4 text-[16px] font-bold transition-colors duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ochre';

/**
 * Le menu latéral brun de l'espace prestataire, sur ordinateur et tablette (refonte, sprint 1, 15/12/2026 ;
 * maquette `/mnt/project-files/maquette-espace-pro/`, écran 1) : toute la hauteur de l'écran, le logo et le badge
 * « Espace prestataire » en haut, les pages, puis « Ma page publique » (sa fiche vue comme un client) et, en bas,
 * la mise en avant payante, annoncée « Bientôt » (décidée pour après le lancement).
 * Sur téléphone, la barre d'onglets du bas le remplace (`MobileTabBar side="provider"`).
 *
 * Rétractable (15/12/2026) : ouvert (280 px, icônes et libellés) ou réduit (76 px, icônes seules, le symbole
 * Wenzee en haut, pastilles gardées, infobulles au survol et au focus clavier). Le bouton du haut passe de l'un à
 * l'autre ; l'état est gardé dans le navigateur (`useProSidebarStore`). Une seule navigation pour les deux états.
 */
export function ProSidebar({ className }: { className?: string }) {
  const unread = useUnreadCount('provider');
  const pending = useProviderDashboard().data?.pendingRequestsCount ?? 0;
  const profile = useMyProviderProfile().data?.profile;
  const published = profile?.status === 'published';
  const collapsed = useProSidebarStore((state) => state.collapsed);
  const toggle = useProSidebarStore((state) => state.toggle);

  const main: Item[] = [
    { to: '/pro', label: 'Tableau de bord', icon: House, end: true },
    {
      to: '/pro/demandes',
      label: 'Demandes reçues',
      icon: FileText,
      badge: pending,
      badgeHint: 'à traiter',
    },
    { to: '/pro/reservations', label: 'Réservations', icon: CalendarCheck },
    {
      to: '/pro/messages',
      label: 'Messages',
      icon: MessageCircle,
      badge: unread,
      badgeHint: unread > 1 ? 'non lus' : 'non lu',
    },
    { to: '/pro/agenda', label: 'Agenda', icon: CalendarDays },
    { to: '/pro/avis', label: 'Avis', icon: Star },
  ];
  const account: Item[] = [
    { to: '/pro/profil', label: 'Mon profil', icon: Store },
    ...(published ? [{ to: '/pro/ma-page', label: 'Ma page publique', icon: Eye }] : []),
    { to: '/pro/compte', label: 'Mon compte', icon: UserRound },
  ];

  return (
    <TooltipProvider>
      <aside
        data-collapsed={collapsed}
        className={cn(
          'flex flex-col gap-6 overflow-x-hidden bg-sidebar px-3 pt-7 pb-5 text-sidebar-foreground transition-[width]',
          ANIM,
          collapsed ? 'w-[76px]' : 'w-[280px]',
          className,
        )}
      >
        <div className="flex flex-col gap-3">
          <div className="relative flex h-9 items-center">
            <Link
              to="/pro"
              aria-label="Wenzee, tableau de bord"
              className={cn(
                'relative block h-9 shrink-0 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ochre',
                collapsed ? 'w-[52px]' : 'w-[150px]',
              )}
            >
              {/* Ouvert : le logo complet ; réduit : le symbole seul, centré. Fondu de l'un à l'autre. */}
              <Logo
                variant="light"
                className={cn(
                  'absolute top-0 left-2 h-9 max-w-none transition-opacity',
                  ANIM,
                  collapsed ? 'opacity-0' : 'opacity-100',
                )}
              />
              <Logo
                variant="symbol"
                className={cn(
                  'absolute top-1/2 left-1/2 h-8 -translate-x-1/2 -translate-y-1/2 transition-opacity',
                  ANIM,
                  collapsed ? 'opacity-100' : 'opacity-0',
                )}
              />
            </Link>
            {!collapsed && <ToggleButton collapsed={false} onToggle={toggle} className="ml-auto" />}
          </div>
          {collapsed ? (
            <ToggleButton collapsed onToggle={toggle} className="mx-auto" />
          ) : (
            <span className="ml-2 self-start rounded-full bg-white/12 px-3 py-1 text-[13px] font-bold whitespace-nowrap">
              Espace prestataire
            </span>
          )}
        </div>

        <nav aria-label="Espace prestataire" className="flex flex-col gap-1">
          {main.map((item) => (
            <SideLink key={item.to} item={item} collapsed={collapsed} />
          ))}
          <div className="mx-2 my-2 h-px bg-sidebar-border" aria-hidden />
          {account.map((item) => (
            <SideLink key={item.to} item={item} collapsed={collapsed} />
          ))}
        </nav>

        {/* Le bloc du bas s'efface quand le menu se réduit (gardé à sa largeur : pas de texte qui se replie). */}
        <div
          data-testid="pro-promo"
          aria-hidden={collapsed || undefined}
          inert={collapsed}
          className={cn(
            'mt-auto flex min-h-44 w-[256px] shrink-0 flex-col justify-end gap-1.5 overflow-hidden rounded-[18px] bg-cover bg-center p-4 transition-opacity',
            ANIM,
            collapsed ? 'pointer-events-none opacity-0' : 'opacity-100',
          )}
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgb(60 40 30 / 0.15), rgb(43 26 18 / 0.92) 60%), url(/images/hero/soiree.webp)',
          }}
        >
          <p className="text-[17px] font-black text-white">Booste ta visibilité</p>
          <p className="text-[13px] leading-snug text-sidebar-foreground">
            Apparais en tête des recherches de ta catégorie.
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1.5 self-start rounded-full bg-white/14 px-3 py-1.5 text-[13px] font-extrabold text-white">
            <Rocket className="size-4" aria-hidden />
            Bientôt disponible
          </span>
        </div>
      </aside>
    </TooltipProvider>
  );
}

/** Le bouton du haut : réduire (chevron gauche) ou développer (chevron droit) le menu. */
function ToggleButton({
  collapsed,
  onToggle,
  className,
}: {
  collapsed: boolean;
  onToggle(): void;
  className?: string;
}) {
  const Icon = collapsed ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={collapsed ? 'Développer le menu' : 'Réduire le menu'}
      aria-expanded={!collapsed}
      title={collapsed ? 'Développer le menu' : 'Réduire le menu'}
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors outline-none hover:bg-white/20 focus-visible:ring-[3px] focus-visible:ring-ochre',
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}

function SideLink({ item, collapsed }: { item: Item; collapsed: boolean }) {
  const { to, label, icon: Icon, end, badge, badgeHint } = item;
  // L'état actif est calculé ici (et non par une fonction `className` de NavLink) : l'infobulle (`asChild`)
  // fusionne les classes en texte, ce qui casserait une fonction.
  const isActive = useMatch({ path: useResolvedPath(to).pathname, end: !!end }) !== null;
  const link = (
    <NavLink
      to={to}
      end={end}
      className={cn(
        ITEM,
        isActive
          ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-card'
          : 'text-sidebar-foreground hover:bg-white/10',
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      {/* Le libellé reste dans la page (nom du lien pour les lecteurs d'écran) : il s'efface seulement. */}
      <span
        className={cn(
          'whitespace-nowrap transition-opacity',
          ANIM,
          collapsed ? 'opacity-0' : 'opacity-100',
        )}
      >
        {label}
      </span>
      {!!badge && (
        <span
          className={cn(
            'flex items-center justify-center rounded-full bg-accent font-black text-accent-foreground',
            collapsed
              ? 'absolute top-1 left-[30px] h-5 min-w-5 px-1 text-[11px] ring-2 ring-sidebar'
              : 'ml-auto h-6 min-w-6 px-1.5 text-xs',
          )}
        >
          {badge}
          <span className="sr-only"> {badgeHint}</span>
        </span>
      )}
    </NavLink>
  );
  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        {label}
        {!!badge && ` · ${badge} ${badgeHint}`}
      </TooltipContent>
    </Tooltip>
  );
}
