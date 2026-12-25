import { useMyProviderProfile, useProviderDashboard, useUnreadCount } from '@afro/common';
import {
  CalendarCheck,
  CalendarDays,
  Eye,
  FileText,
  House,
  Megaphone,
  MessageCircle,
  Rocket,
  Star,
  Store,
  UserRound,
} from 'lucide-react';
import {
  SIDEBAR_ANIM,
  SpaceSidebar,
  type SpaceSidebarItem,
} from '@/components/layout/SpaceSidebar';
import { useOpenOpportunities } from '@/features/opportunities/lib/useOpenOpportunities';
import { cn } from '@/lib/utils';
import { useProSidebarStore } from '@/stores/proSidebar';

/**
 * Le menu latéral brun de l'espace prestataire, sur ordinateur et tablette (refonte, sprint 1, 15/12/2026 ;
 * maquette `/mnt/project-files/maquette-espace-pro/`, écran 1) : toute la hauteur de l'écran, le logo et le badge
 * « Espace prestataire » en haut, les pages, puis « Ma page publique » (sa fiche vue comme un client) et, en bas,
 * la mise en avant payante, annoncée « Bientôt » (décidée pour après le lancement).
 * Sur téléphone, la barre d'onglets du bas le remplace (`MobileTabBar side="provider"`).
 *
 * Rétractable (15/12/2026) : ouvert (280 px, icônes et libellés) ou réduit (76 px, icônes seules, le symbole
 * Wenzee en haut, pastilles gardées, infobulles au survol et au focus clavier). Le bouton du haut passe de l'un à
 * l'autre ; l'état est gardé dans le navigateur (`useProSidebarStore`). Le menu lui-même est `SpaceSidebar`,
 * partagé avec le back-office admin (17/12/2026).
 */
export function ProSidebar({ className }: { className?: string }) {
  const unread = useUnreadCount('provider');
  const pending = useProviderDashboard().data?.pendingRequestsCount ?? 0;
  const opportunities = useOpenOpportunities().length;
  const profile = useMyProviderProfile().data?.profile;
  const published = profile?.status === 'published';
  const collapsed = useProSidebarStore((state) => state.collapsed);
  const toggle = useProSidebarStore((state) => state.toggle);

  const main: SpaceSidebarItem[] = [
    { to: '/pro', label: 'Tableau de bord', icon: House, end: true },
    {
      to: '/pro/demandes',
      label: 'Demandes reçues',
      icon: FileText,
      badge: pending,
      badgeHint: 'à traiter',
    },
    {
      to: '/pro/opportunites',
      label: 'Opportunités',
      icon: Megaphone,
      badge: opportunities,
      badgeHint: 'à découvrir',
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
  const account: SpaceSidebarItem[] = [
    { to: '/pro/profil', label: 'Mon profil', icon: Store },
    ...(published ? [{ to: '/pro/ma-page', label: 'Ma page publique', icon: Eye }] : []),
    { to: '/pro/compte', label: 'Mon compte', icon: UserRound },
  ];

  return (
    <SpaceSidebar
      homeTo="/pro"
      homeLabel="Wenzee, tableau de bord"
      spaceLabel="Espace prestataire"
      groups={[main, account]}
      collapsed={collapsed}
      onToggle={toggle}
      className={className}
      footer={
        // Le bloc du bas s'efface quand le menu se réduit (gardé à sa largeur : pas de texte qui se replie).
        <div
          data-testid="pro-promo"
          aria-hidden={collapsed || undefined}
          inert={collapsed}
          className={cn(
            'mt-auto flex min-h-44 w-[256px] shrink-0 flex-col justify-end gap-1.5 overflow-hidden rounded-[18px] bg-cover bg-center p-4 transition-opacity',
            SIDEBAR_ANIM,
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
      }
    />
  );
}
