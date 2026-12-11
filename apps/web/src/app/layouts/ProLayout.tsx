import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  MessageCircle,
  Star,
  Store,
  UserRound,
} from 'lucide-react';
import { useUnreadCount } from '@afro/common';
import { Outlet, useLocation } from 'react-router';
import { Navbar } from '@/components/layout/Navbar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SpaceNav, type SpaceNavItem } from '@/components/layout/SpaceNav';

const baseItems: SpaceNavItem[] = [
  { to: '/pro', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/pro/demandes', label: 'Demandes reçues', icon: FileText },
  { to: '/pro/messages', label: 'Messages', icon: MessageCircle },
  { to: '/pro/agenda', label: 'Agenda', icon: CalendarDays },
  { to: '/pro/avis', label: 'Avis', icon: Star },
  { to: '/pro/profil', label: 'Mon profil', icon: Store },
  { to: '/pro/compte', label: 'Mon compte', icon: UserRound },
];

/**
 * Gabarit de l'espace prestataire : menu latéral sur grand écran,
 * onglets défilants en haut sur téléphone. V2-1a : un compte prestataire n'a que ce côté-là
 * (plus de bouton « Passer en mode client »).
 */
export function ProLayout() {
  // Pastille « non lus » sur « Messages », rafraîchie avec la messagerie.
  const unread = useUnreadCount('provider');
  // Téléphone, « Mon compte » : écran façon app, sans la rangée de liens du haut (tout est dans le menu ☰).
  const onAccount = useLocation().pathname.startsWith('/pro/compte');
  const items = baseItems.map((item) =>
    item.to.endsWith('/messages') ? { ...item, badge: unread } : item,
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar spaceLabel="Espace pro" tabBar={false} />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
        <SpaceNav
          items={items}
          label="Espace prestataire"
          variant="side"
          tone="dark"
          className="hidden w-56 shrink-0 md:block"
        />
        {!onAccount && (
          <SpaceNav
            items={items}
            label="Espace prestataire (mobile)"
            variant="top"
            className="border-b md:hidden"
          />
        )}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
