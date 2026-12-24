import { CalendarCheck, FileText, Star, UserRound } from 'lucide-react';
import { Outlet, useLocation } from 'react-router';
import { Navbar } from '@/components/layout/Navbar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SpaceNav, type SpaceNavItem } from '@/components/layout/SpaceNav';
import { cn } from '@/lib/utils';
import { useSessionStore } from '@/stores/session';

/**
 * Les grands onglets de l'espace client. « Messages » n'en fait plus partie depuis le 20/12/2026 (choix de Mouss) :
 * la messagerie s'ouvre depuis le menu Hamburger (et l'onglet du bas sur téléphone), comme une page à part.
 */
const items: SpaceNavItem[] = [
  { to: '/espace/demandes', label: 'Mes demandes', icon: FileText },
  { to: '/espace/reservations', label: 'Réservations', icon: CalendarCheck },
  { to: '/espace/avis', label: 'Mes avis', icon: Star },
  { to: '/espace/compte', label: 'Mon compte', icon: UserRound },
];

/** Les sections sans grands onglets sur téléphone (écrans façon app, avec leur propre retour). */
const PHONE_APP_SECTIONS = new Set(['compte', 'demandes', 'reservations', 'avis']);

/** Les sections sans grands onglets du tout : la messagerie, une page à part ouverte depuis le menu (20/12/2026). */
const STANDALONE_SECTIONS = new Set(['messages']);

/**
 * Gabarit de l'espace client : navbar, grands onglets (Mes demandes, Réservations, Mes avis, Mon compte ;
 * pas sur « Messages », page à part), puis la page, dans un conteneur large (1426 px max., comme la maquette du tableau de bord).
 * Un léger fondu accompagne le changement d'onglet (désactivé si « réduire les animations »).
 * Déconnecté (« Messages » montre alors « Connecte-toi », `SignInRequired`) : ni badge « Espace client »
 * ni grands onglets, seulement la page.
 */
export function ClientLayout() {
  const signedIn = useSessionStore((state) => state.user !== null);
  // La clé du fondu : la section (`/espace/messages/conv-1` → `messages`), pas l'adresse complète,
  // pour ne pas rejouer l'animation en ouvrant une conversation ou un filtre.
  const section = useLocation().pathname.split('/')[2] ?? '';

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar spaceLabel={signedIn ? 'Espace client' : undefined} />
      <div className="mx-auto w-full max-w-[1458px] flex-1 px-4 pt-5 pb-16 sm:pt-6 lg:pb-24">
        {/* Téléphone : écrans façon app, sans les grands onglets. « Mon compte » (choix de Mouss, 10/12/2026) ; « Mes demandes », « Mes réservations », « Mes avis » et « Laisser un avis » (19/12/2026), qui s'ouvrent
            depuis le Profil et ont leur flèche de retour. */}
        {signedIn && !STANDALONE_SECTIONS.has(section) && (
          <ClientSpaceNav hideOnPhone={PHONE_APP_SECTIONS.has(section)} />
        )}
        {/* Fondu CSS (tw-animate-css), sans déplacement : rien ne bouge sous le doigt ; coupé par « réduire les animations ». */}
        <main key={section} className="animate-in duration-300 fade-in motion-reduce:animate-none">
          <Outlet />
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}

/** Les grands onglets de l'espace client (connecté seulement). */
function ClientSpaceNav({ hideOnPhone }: { hideOnPhone: boolean }) {
  return (
    <SpaceNav
      items={items}
      label="Espace client"
      variant="tabs"
      className={cn('mb-6 border-b sm:px-6 lg:mb-7 lg:px-10', hideOnPhone && 'max-md:hidden')}
    />
  );
}
