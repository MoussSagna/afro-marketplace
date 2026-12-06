import { useUnreadCount } from '@afro/common';
import { Link, useLocation } from 'react-router';
import { cn } from '@/lib/utils';
import { useSessionStore } from '@/stores/session';
import { MOBILE_TABS } from './mobileTabs';

/**
 * Les pages qui, dans l'app, s'ouvrent PAR-DESSUS les onglets (sans barre) : fiche prestataire et demande de
 * devis, une conversation, les pages d'un événement (création, détail, devis), la déconnexion.
 * Ici aussi, pas de barre : elle cacherait leurs propres boutons du bas.
 */
const WITHOUT_TAB_BAR = /^\/(prestataires\/|espace\/messages\/|evenements\/|deconnexion)/;

/** Les couleurs du verre clair de l'app (`GlassTabBar`, maquette section 6). */
const ACTIVE = 'text-primary'; // #7A1F0E
const INACTIVE = 'text-[#7D6A5E]'; // gris chaud de l'app (contraste 4,6:1 sur le verre clair)

/**
 * La barre d'onglets du bas sur téléphone (moins de 768 px), copie de la `GlassTabBar` de l'app mobile :
 * une pilule de verre flottante (66 px de haut, 16 px des bords, 10 px du bas), 5 onglets de 56 px
 * (icône 24 px + nom en 10 px), onglet actif en terre, pastille soleil des messages non lus.
 * Différences assumées : elle ne se rétracte pas en rond au défilement (la navbar du haut se cache déjà), et
 * son voile est presque opaque (95 % au lieu de 45 %) : les noms des onglets (10 px) restent lisibles
 * (contraste AA) même au-dessus d’une photo ou du pied de page brun.
 * La place qu'elle prend en bas de la page est réservée dans `index.css` (`body:has([data-mobile-tab-bar])`).
 */
export function MobileTabBar() {
  const { pathname } = useLocation();
  const user = useSessionStore((state) => state.user);

  if (WITHOUT_TAB_BAR.test(pathname)) return null;

  return (
    <nav
      aria-label="Onglets"
      data-mobile-tab-bar
      className="fixed inset-x-4 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 h-[66px] overflow-hidden rounded-full border border-white/60 bg-white/95 shadow-[0_10px_30px_rgba(43,26,18,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
    >
      <ul className="flex h-full items-center justify-around px-1.5">
        {MOBILE_TABS.map((tab) => {
          const active = tab.match.test(pathname);
          const Icon = tab.icon;
          const isMessages = tab.to === '/espace/messages';
          return (
            <li key={tab.to}>
              <Link
                to={tab.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-12 w-14 flex-col items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                  active ? ACTIVE : INACTIVE,
                )}
              >
                <Icon className="size-6" strokeWidth={active ? 2.4 : 2} aria-hidden />
                <span
                  className={cn(
                    'mt-0.5 w-16 truncate text-center text-[10px] leading-3',
                    active ? 'font-bold' : 'font-medium',
                  )}
                >
                  {tab.label}
                </span>
                {/* Les non-lus : seulement connecté (sinon, pas de conversations à lire). */}
                {isMessages && user && <UnreadBadge />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** La pastille soleil des messages non lus (côté client), masquée à 0. */
function UnreadBadge() {
  const unread = useUnreadCount('client');
  if (unread <= 0) return null;
  return (
    <span
      data-testid="tab-unread"
      className="absolute top-1 right-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#F3B618] px-1 text-[10px] leading-none font-bold text-foreground"
    >
      {unread > 99 ? '99+' : unread}
      <span className="sr-only"> non lus</span>
    </span>
  );
}
