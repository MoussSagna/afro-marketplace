import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink, useMatch, useResolvedPath } from 'react-router';
import { Logo } from '@/components/Logo';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface SpaceSidebarItem {
  /** Une page de l'espace (`to`) ou une action (`onSelect`, ex. « Réinitialiser les données de démo »). */
  to?: string;
  onSelect?(): void;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
  /** Le sens de la pastille, pour les lecteurs d'écran (« 3 à traiter »). */
  badgeHint?: string;
}

/** La durée des animations du menu (largeur, libellés, bloc du bas) : 250 ms. */
export const SIDEBAR_ANIM = 'duration-250 ease-out motion-reduce:transition-none';

/**
 * Une ligne du menu. Le padding (16 px) ne change pas entre les deux états : réduit à 76 px, l'icône tombe
 * pile au centre, sans bouger pendant l'animation.
 */
const ITEM =
  'relative flex min-h-12 w-full items-center gap-3.5 rounded-[14px] px-4 text-[16px] font-bold transition-colors duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ochre';

interface SpaceSidebarProps {
  /** Où mène le logo (la page d'accueil de l'espace) et son nom pour les lecteurs d'écran. */
  homeTo: string;
  homeLabel: string;
  /** Le badge sous le logo (« Espace prestataire », « Back-office admin ») ; aussi le nom de la navigation. */
  spaceLabel: string;
  /** Le nom de la navigation pour les lecteurs d'écran, s'il diffère du badge (back-office : « Administration »). */
  navLabel?: string;
  /** Les groupes de liens, séparés par un trait. */
  groups: SpaceSidebarItem[][];
  /** Le bloc du bas (gardé à sa largeur et effacé quand le menu est réduit). */
  footer?: ReactNode;
  /** Réduit aux icônes (76 px) ou ouvert (280 px). */
  collapsed: boolean;
  /** Le bouton « Réduire / Développer le menu ». Sans lui (tiroir du téléphone), le menu reste ouvert. */
  onToggle?(): void;
  className?: string;
}

/**
 * Le menu latéral brun des espaces de travail (espace pro, back-office admin), d'après la maquette
 * `maquette-espace-pro/` : le logo et le badge de l'espace en haut, les pages, puis un bloc en bas.
 * Rétractable : ouvert (280 px, icônes et libellés) ou réduit (76 px, icônes seules, le symbole Wenzee en haut,
 * pastilles gardées, infobulles au survol et au focus clavier). Une seule navigation pour les deux états.
 */
export function SpaceSidebar({
  homeTo,
  homeLabel,
  spaceLabel,
  navLabel = spaceLabel,
  groups,
  footer,
  collapsed,
  onToggle,
  className,
}: SpaceSidebarProps) {
  return (
    <TooltipProvider>
      <aside
        data-collapsed={collapsed}
        className={cn(
          'flex flex-col gap-6 overflow-x-hidden bg-sidebar px-3 pt-7 pb-5 text-sidebar-foreground transition-[width]',
          SIDEBAR_ANIM,
          collapsed ? 'w-[76px]' : 'w-[280px]',
          className,
        )}
      >
        <div className="flex flex-col gap-3">
          <div className="relative flex h-9 items-center">
            <Link
              to={homeTo}
              aria-label={homeLabel}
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
                  SIDEBAR_ANIM,
                  collapsed ? 'opacity-0' : 'opacity-100',
                )}
              />
              <Logo
                variant="symbol"
                className={cn(
                  'absolute top-1/2 left-1/2 h-8 -translate-x-1/2 -translate-y-1/2 transition-opacity',
                  SIDEBAR_ANIM,
                  collapsed ? 'opacity-100' : 'opacity-0',
                )}
              />
            </Link>
            {onToggle && !collapsed && (
              <ToggleButton collapsed={false} onToggle={onToggle} className="ml-auto" />
            )}
          </div>
          {collapsed ? (
            onToggle && <ToggleButton collapsed onToggle={onToggle} className="mx-auto" />
          ) : (
            <span className="ml-2 self-start rounded-full bg-white/12 px-3 py-1 text-[13px] font-bold whitespace-nowrap">
              {spaceLabel}
            </span>
          )}
        </div>

        <nav aria-label={navLabel} className="flex flex-col gap-1">
          {groups.map((group, index) => (
            <div key={index} className="contents">
              {index > 0 && <div className="mx-2 my-2 h-px bg-sidebar-border" aria-hidden />}
              {group.map((item) => (
                <SpaceSidebarRow key={item.to ?? item.label} item={item} collapsed={collapsed} />
              ))}
            </div>
          ))}
        </nav>

        {footer}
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

/** Une ligne : un lien vers une page (`to`) ou un bouton d'action (`onSelect`). Exportée pour le bloc du bas. */
export function SpaceSidebarRow({
  item,
  collapsed,
}: {
  item: SpaceSidebarItem;
  collapsed: boolean;
}) {
  const { label, icon: Icon, badge, badgeHint } = item;
  // L'état actif est calculé ici (et non par une fonction `className` de NavLink) : l'infobulle (`asChild`)
  // fusionne les classes en texte, ce qui casserait une fonction. Une action (sans `to`) n'est jamais active.
  const resolved = useResolvedPath(item.to ?? '.').pathname;
  const isActive = useMatch({ path: resolved, end: !!item.end }) !== null && !!item.to;
  const content = (
    <>
      <Icon className="size-5 shrink-0" aria-hidden />
      {/* Le libellé reste dans la page (nom du lien pour les lecteurs d'écran) : il s'efface seulement. */}
      <span
        className={cn(
          'whitespace-nowrap transition-opacity',
          SIDEBAR_ANIM,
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
    </>
  );
  const control = item.to ? (
    <NavLink
      to={item.to}
      end={item.end}
      className={cn(
        ITEM,
        isActive
          ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-card'
          : 'text-sidebar-foreground hover:bg-white/10',
      )}
    >
      {content}
    </NavLink>
  ) : (
    <button
      type="button"
      onClick={item.onSelect}
      className={cn(ITEM, 'text-left text-sidebar-foreground hover:bg-white/10')}
    >
      {content}
    </button>
  );
  if (!collapsed) return control;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent side="right">
        {label}
        {!!badge && ` · ${badge} ${badgeHint}`}
      </TooltipContent>
    </Tooltip>
  );
}
