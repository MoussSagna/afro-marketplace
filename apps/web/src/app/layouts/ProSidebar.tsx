import { useMyProviderProfile, useProviderDashboard, useUnreadCount } from '@afro/common';
import {
  CalendarCheck,
  CalendarDays,
  ExternalLink,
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
import { Link, NavLink } from 'react-router';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/utils';

interface Item {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
  /** Le sens de la pastille, pour les lecteurs d'écran (« 3 à traiter »). */
  badgeHint?: string;
}

const ITEM =
  'flex min-h-12 items-center gap-3.5 rounded-[14px] px-4 text-[16px] font-bold transition-colors duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ochre';

/**
 * Le menu latéral brun de l'espace prestataire, sur ordinateur et tablette (refonte, sprint 1, 15/12/2026 ;
 * maquette `/mnt/project-files/maquette-espace-pro/`, écran 1) : toute la hauteur de l'écran, le logo et le badge
 * « Espace prestataire » en haut, les pages, puis « Ma page publique » (sa fiche vue comme un client) et, en bas,
 * la mise en avant payante, annoncée « Bientôt » (décidée pour après le lancement).
 * Sur téléphone, la barre d'onglets du bas le remplace (`MobileTabBar side="provider"`).
 */
export function ProSidebar({ className }: { className?: string }) {
  const unread = useUnreadCount('provider');
  const pending = useProviderDashboard().data?.pendingRequestsCount ?? 0;
  const profile = useMyProviderProfile().data?.profile;
  const published = profile?.status === 'published';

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

  return (
    <aside
      className={cn(
        'flex flex-col gap-6 bg-sidebar px-4 pt-7 pb-5 text-sidebar-foreground',
        className,
      )}
    >
      <div className="flex flex-col items-start gap-3 px-2">
        <Link
          to="/pro"
          aria-label="Wenzee, tableau de bord"
          className="rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ochre"
        >
          <Logo variant="light" className="h-9" />
        </Link>
        <span className="rounded-full bg-white/12 px-3 py-1 text-[13px] font-bold">
          Espace prestataire
        </span>
      </div>

      <nav aria-label="Espace prestataire" className="flex flex-col gap-1">
        {main.map((item) => (
          <SideLink key={item.to} item={item} />
        ))}
        <div className="mx-2 my-2 h-px bg-sidebar-border" aria-hidden />
        <SideLink item={{ to: '/pro/profil', label: 'Mon profil', icon: Store }} />
        {published && profile && (
          <Link
            to={`/prestataires/${profile.slug}`}
            className={cn(ITEM, 'text-sidebar-foreground hover:bg-white/10')}
          >
            <Eye className="size-5" aria-hidden />
            Ma page publique
            <ExternalLink className="ml-auto size-4 opacity-60" aria-hidden />
          </Link>
        )}
        <SideLink item={{ to: '/pro/compte', label: 'Mon compte', icon: UserRound }} />
      </nav>

      <div
        data-testid="pro-promo"
        className="mt-auto flex min-h-44 flex-col justify-end gap-1.5 overflow-hidden rounded-[18px] bg-cover bg-center p-4"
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
  );
}

function SideLink({ item }: { item: Item }) {
  const { to, label, icon: Icon, end, badge, badgeHint } = item;
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          ITEM,
          isActive
            ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-card'
            : 'text-sidebar-foreground hover:bg-white/10',
        )
      }
    >
      <Icon className="size-5" aria-hidden />
      {label}
      {!!badge && (
        <span className="ml-auto flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-black text-accent-foreground">
          {badge}
          <span className="sr-only"> {badgeHint}</span>
        </span>
      )}
    </NavLink>
  );
}
