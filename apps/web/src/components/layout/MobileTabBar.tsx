import {
  badgeLabel,
  TAB_BAR_ANIMATION,
  TAB_BAR_BADGE,
  TAB_BAR_BLUR_PX,
  TAB_BAR_GLASS,
  TAB_BAR_SIZE,
  TAB_BAR_SPACE,
  useProviderDashboard,
  useUnreadCount,
  type TabBarGlass,
} from '@afro/common';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionStyle,
} from 'motion/react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { usePrefersDark } from '@/hooks/usePrefersDark';
import { useAuthModalStore } from '@/stores/authModal';
import { useSessionStore } from '@/stores/session';
import { useMobileTabBarStore } from '@/stores/mobileTabBar';
import {
  hasTabBar,
  mobileTabHref,
  mobileTabLabel,
  mobileTabsFor,
  type MobileTab,
  type TabBarSide,
} from './mobileTabs';
import { useTabBarCollapse } from './useTabBarCollapse';

const S = TAB_BAR_SIZE;
const A = TAB_BAR_ANIMATION;

/**
 * La barre d'onglets du bas sur téléphone (moins de 768 px) : la `GlassTabBar` de l'app mobile, à l'identique.
 * Toutes ses valeurs (onglets, dimensions, seuils, durée, courbe, fondus, verres) viennent de `@afro/common`
 * (`utils/tabBar.ts`), lues aussi par l'app.
 * - Dépliée : pilule de verre flottante (flou + voile), onglet actif en terre (soleil en sombre), noms sous les icônes.
 *   Voile assez opaque et halo autour des icônes et des noms : lisible même au-dessus d'un texte noir ou d'une
 *   photo sombre (calcul du pire cas dans `tabBar.ts`).
 * - Rétractée (on descend, `useTabBarCollapse`) : un rond de 60 px qui ne garde que l'onglet actif et sa pastille ;
 *   le toucher, remonter ou changer d'onglet la redéplie. Une seule progression 0 → 1 pilote tout, comme dans l'app.
 * - « Réduire les animations » : change d'état sans mouvement.
 * - Thème : suit celui du téléphone (`prefers-color-scheme`), comme l'app par défaut.
 * - Espace prestataire (`side="provider"`) : les 5 onglets du mode pro de l'app (Tableau, Demandes, Messages,
 *   Agenda, Profil) dans le verre brun de l'app, pour qu'on sache toujours de quel côté on est ; pastille des
 *   demandes à traiter sur « Demandes », des non-lus sur « Messages ».
 * Sa place en bas de page : `--tab-bar-space` (= `TAB_BAR_SPACE`), lu par `index.css`.
 */
export function MobileTabBar({ side = 'client' }: { side?: TabBarSide }) {
  const { pathname } = useLocation();
  const user = useSessionStore((state) => state.user);
  const openAuthModal = useAuthModalStore((state) => state.openAuthModal);
  const prefersDark = usePrefersDark();
  const glass = TAB_BAR_GLASS[side === 'provider' ? 'pro' : prefersDark ? 'dark' : 'light'];
  const tabs = mobileTabsFor(side);
  // Un léger halo de la couleur du verre autour des icônes et des noms : ils se détachent d'un fond chargé.
  const halo = `drop-shadow(0 0 2px ${glass.halo})`;
  const reduceMotion = useReducedMotion() ?? false;
  const active = tabs.find((tab) => tab.match.test(pathname));
  const { collapsed, expand } = useTabBarCollapse(active?.route ?? pathname);
  // Une page peut poser sa propre barre à la place (mode sélection de la messagerie).
  const replaced = useMobileTabBarStore((state) => state.requests > 0);
  const visible = hasTabBar(pathname, side) && !replaced;

  // 0 = dépliée, 1 = rond : la durée et la courbe de l'app.
  const progress = useMotionValue(collapsed ? 1 : 0);
  useEffect(() => {
    const target = collapsed ? 1 : 0;
    if (reduceMotion) {
      progress.set(target);
      return;
    }
    const controls = animate(progress, target, {
      duration: A.durationMs / 1000,
      ease: [...A.easing],
    });
    return () => controls.stop();
  }, [collapsed, progress, reduceMotion]);

  // La place réservée en bas des pages (index.css).
  useEffect(() => {
    document.documentElement.style.setProperty('--tab-bar-space', `${TAB_BAR_SPACE}px`);
  }, []);

  // Largeur : toute la largeur moins les marges → le rond ; hauteur : 66 → 60 px.
  const width = useTransform(progress, (p) => `calc(${(1 - p) * 100}% + ${p * S.ballSize}px)`);
  const height = useTransform(progress, [0, 1], [S.barHeight, S.ballSize]);
  const tabsOpacity = useTransform(progress, [...A.tabsFade], [1, 0]);
  const labelsOpacity = useTransform(progress, [...A.labelsFade], [1, 0]);
  const ballOpacity = useTransform(progress, [...A.ballFade], [0, 1]);

  if (!visible) return null;
  const ActiveIcon = active?.icon;

  return (
    <nav
      aria-label="Onglets"
      data-mobile-tab-bar
      data-collapsed={collapsed}
      data-side={side}
      className="fixed z-40 md:hidden"
      style={{
        left: S.sideMargin,
        right: S.sideMargin,
        bottom: `calc(${S.bottomGap}px + env(safe-area-inset-bottom))`,
        height: S.barHeight,
      }}
    >
      <motion.div
        data-testid="tab-bar-glass"
        // Flou, voile et repli sans flou : `[data-tab-bar-glass]` dans index.css.
        data-tab-bar-glass
        className="absolute bottom-0 left-0 overflow-hidden rounded-full border"
        style={
          {
            width,
            height,
            borderColor: glass.edge,
            boxShadow: glass.shadow,
            '--tab-veil': glass.veil,
            '--tab-veil-solid': glass.solidVeil,
            '--tab-blur': `${TAB_BAR_BLUR_PX}px`,
          } as MotionStyle
        }
      >
        {/* Les 5 onglets (barre dépliée). Toute la largeur, même quand le verre se resserre. */}
        <motion.ul
          aria-hidden={collapsed || undefined}
          inert={collapsed || undefined}
          className="absolute top-0 left-0 flex items-center justify-around"
          style={{
            width: `calc(100vw - ${S.sideMargin * 2}px)`,
            height: S.barHeight,
            paddingInline: S.rowPadding,
            opacity: tabsOpacity,
            pointerEvents: collapsed ? 'none' : 'auto',
          }}
        >
          {tabs.map((tab) => {
            const focused = tab === active;
            const Icon = tab.icon;
            const color = focused ? glass.active : glass.inactive;
            return (
              <li key={tab.to}>
                <Link
                  to={mobileTabHref(tab, !!user)}
                  onClick={(event) => {
                    // Déconnecté, « Connexion » ouvre la même modal que sur ordinateur (choix de Mouss,
                    // 11/12/2026). Le lien vers la page reste pour un nouvel onglet.
                    if (tab.route !== 'compte' || user) return;
                    event.preventDefault();
                    openAuthModal({ returnFocusTo: event.currentTarget });
                  }}
                  aria-current={focused ? 'page' : undefined}
                  className="relative flex flex-col items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                  style={{ width: S.tabWidth, height: S.tabHeight, color }}
                >
                  <Icon
                    aria-hidden
                    size={S.iconSize}
                    strokeWidth={focused ? S.activeStroke : S.inactiveStroke}
                    style={{ filter: halo }}
                  />
                  {/* Le nom : s'efface un peu avant les icônes. */}
                  <motion.span
                    className="truncate text-center"
                    style={{
                      width: S.labelWidth,
                      marginTop: S.labelGap,
                      fontSize: S.labelSize,
                      lineHeight: `${S.labelLineHeight}px`,
                      fontWeight: focused ? 700 : 500,
                      opacity: labelsOpacity,
                      filter: halo,
                    }}
                  >
                    {mobileTabLabel(tab, !!user)}
                  </motion.span>
                  {tab.badge && user && (
                    <TabBadge kind={tab.badge} side={side} glass={glass} place="inTab" />
                  )}
                </Link>
              </li>
            );
          })}
        </motion.ul>

        {/* Le rond (barre rétractée) : l'onglet actif seulement ; le toucher redéplie la barre. */}
        <motion.div
          aria-hidden={!collapsed || undefined}
          inert={!collapsed || undefined}
          className="absolute top-0 left-0"
          style={{
            width: S.ballSize,
            height: S.ballSize,
            opacity: ballOpacity,
            pointerEvents: collapsed ? 'auto' : 'none',
          }}
        >
          <button
            type="button"
            onClick={expand}
            aria-label={`Afficher les onglets, ${active ? mobileTabLabel(active, !!user) : 'Recherche'} actif`}
            className="relative flex size-full items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {ActiveIcon && (
              <ActiveIcon
                aria-hidden
                size={S.ballIconSize}
                strokeWidth={S.activeStroke}
                color={glass.active}
                style={{ filter: halo }}
              />
            )}
            {active?.badge && user && (
              <TabBadge kind={active.badge} side={side} glass={glass} place="inBall" />
            )}
          </button>
        </motion.div>
      </motion.div>
    </nav>
  );
}

interface TabBadgeProps {
  kind: NonNullable<MobileTab['badge']>;
  side: TabBarSide;
  glass: TabBarGlass;
  place: 'inTab' | 'inBall';
}

/** La pastille d'un onglet : messages non lus, ou demandes à traiter (côté pro). */
function TabBadge({ kind, ...props }: TabBadgeProps) {
  return kind === 'pending' ? <PendingBadge {...props} /> : <UnreadBadge {...props} />;
}

/** Les messages non lus du côté affiché. */
function UnreadBadge({ side, glass, place }: Omit<TabBadgeProps, 'kind'>) {
  const unread = useUnreadCount(side);
  return <Badge count={unread} hint="non lus" testId="tab-unread" glass={glass} place={place} />;
}

/** Les demandes à traiter (le même chiffre que le tableau de bord, comme l'app). */
function PendingBadge({ glass, place }: Omit<TabBadgeProps, 'kind' | 'side'>) {
  const pending = useProviderDashboard().data?.pendingRequestsCount ?? 0;
  return (
    <Badge count={pending} hint="à traiter" testId="tab-pending" glass={glass} place={place} />
  );
}

/** La pastille soleil, masquée à 0 ; « 99+ » au-delà. */
function Badge({
  count,
  hint,
  testId,
  glass,
  place,
}: {
  count: number;
  hint: string;
  testId: string;
  glass: TabBarGlass;
  place: 'inTab' | 'inBall';
}) {
  if (count <= 0) return null;
  const B = TAB_BAR_BADGE;
  return (
    <span
      data-testid={testId}
      className="absolute flex items-center justify-center rounded-full px-1 leading-none font-bold"
      style={{
        top: B[place].top,
        right: B[place].right,
        minWidth: B.size,
        height: B.size,
        borderWidth: B.border,
        borderStyle: 'solid',
        borderColor: glass.badgeEdge,
        backgroundColor: B.background,
        color: B.text,
        fontSize: B.fontSize,
      }}
    >
      {badgeLabel(count)}
      <span className="sr-only"> {hint}</span>
    </span>
  );
}
