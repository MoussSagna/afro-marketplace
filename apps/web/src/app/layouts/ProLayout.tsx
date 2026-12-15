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
import { Outlet } from 'react-router';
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
 * Gabarit de l'espace prestataire : menu latéral à partir de 768 px.
 * Téléphone (15/12/2026) : comme le client et l'app en mode pro, ni navbar ni liens en haut, la barre d'onglets
 * du bas (posée par `Navbar`) : Tableau, Demandes, Messages, Agenda, Profil. « Avis » et « Mon profil »
 * s'ouvrent depuis « Profil » (« Mon compte », groupe « Mon espace pro »).
 * V2-1a : un compte prestataire n'a que ce côté-là (plus de bouton « Passer en mode client »).
 */
export function ProLayout() {
  // Pastille « non lus » sur « Messages », rafraîchie avec la messagerie.
  const unread = useUnreadCount('provider');
  const items = baseItems.map((item) =>
    item.to.endsWith('/messages') ? { ...item, badge: unread } : item,
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar spaceLabel="Espace pro" />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
        <SpaceNav
          items={items}
          label="Espace prestataire"
          variant="side"
          tone="dark"
          className="hidden w-56 shrink-0 md:block"
        />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
