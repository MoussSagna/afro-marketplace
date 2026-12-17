import { useAdminOverview } from '@afro/common';
import { useQueryClient } from '@tanstack/react-query';
import { Flag, Globe, LayoutGrid, LogOut, RotateCcw, UserCheck, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  SIDEBAR_ANIM,
  SpaceSidebar,
  SpaceSidebarRow,
  type SpaceSidebarItem,
} from '@/components/layout/SpaceSidebar';
import { resetDemoData, usesMocks } from '@/lib/resetDemoData';
import { cn } from '@/lib/utils';
import { useAdminSidebarStore } from '@/stores/adminSidebar';
import { useSessionStore } from '@/stores/session';

/**
 * Le menu latéral brun du back-office (17/12/2026), le même que l'espace pro (`SpaceSidebar`) : le logo et le badge
 * « Back office admin » en haut, les 4 pages avec leurs pastilles (profils à valider, signalements à traiter : elles
 * remplacent la cloche sur ordinateur), « Voir le site », puis en bas le compte connecté, « Réinitialiser les données
 * de démo » (mocks seulement) et « Se déconnecter ».
 * - Ordinateur (dès 1024 px) : à gauche, sur toute la hauteur, rétractable (état gardé dans le navigateur).
 * - Téléphone et tablette (`inDrawer`) : dans le tiroir ouvert par ☰, toujours ouvert, sans bouton « Réduire ».
 */
export function AdminSidebar({
  className,
  inDrawer = false,
}: {
  className?: string;
  inDrawer?: boolean;
}) {
  const overview = useAdminOverview().data;
  const user = useSessionStore((state) => state.user);
  const queryClient = useQueryClient();
  const storedCollapsed = useAdminSidebarStore((state) => state.collapsed);
  const toggle = useAdminSidebarStore((state) => state.toggle);
  const collapsed = !inDrawer && storedCollapsed;
  const toReview = overview?.providersToReview ?? 0;
  const openReports = overview?.openReports ?? 0;

  const pages: SpaceSidebarItem[] = [
    { to: '/admin', label: 'Vue d’ensemble', icon: LayoutGrid, end: true },
    {
      to: '/admin/prestataires',
      label: 'Profils à valider',
      icon: UserCheck,
      badge: toReview,
      badgeHint: 'à valider',
    },
    {
      to: '/admin/signalements',
      label: 'Signalements',
      icon: Flag,
      badge: openReports,
      badgeHint: 'à traiter',
    },
    { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: Users },
  ];
  const site: SpaceSidebarItem[] = [{ to: '/', label: 'Voir le site', icon: Globe, end: true }];
  const actions: SpaceSidebarItem[] = [
    ...(usesMocks()
      ? [
          {
            label: 'Réinitialiser la démo',
            icon: RotateCcw,
            onSelect: () => void resetDemoData(queryClient),
          },
        ]
      : []),
    { to: '/deconnexion', label: 'Se déconnecter', icon: LogOut },
  ];
  const initials = user ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}` : '';

  return (
    <SpaceSidebar
      homeTo="/admin"
      homeLabel="Wenzee, accueil du back-office"
      spaceLabel="Back office admin"
      navLabel="Administration"
      groups={[pages, site]}
      collapsed={collapsed}
      onToggle={inDrawer ? undefined : toggle}
      className={className}
      footer={
        <div data-testid="admin-account" className="mt-auto flex flex-col gap-1">
          {user && (
            <div
              className={cn(
                'mb-2 flex items-center gap-3 rounded-[14px] bg-white/8',
                collapsed ? 'p-2' : 'p-2.5',
              )}
            >
              <Avatar className="size-9 shrink-0">
                {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                <AvatarFallback className="bg-background text-sm font-bold text-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div
                className={cn(
                  'min-w-0 transition-opacity',
                  SIDEBAR_ANIM,
                  collapsed ? 'opacity-0' : 'opacity-100',
                )}
              >
                <p className="truncate text-sm font-bold text-white">
                  {user.firstName} {user.lastName}
                </p>
                <p className="truncate text-xs">{user.email}</p>
              </div>
            </div>
          )}
          {actions.map((item) => (
            <SpaceSidebarRow key={item.label} item={item} collapsed={collapsed} />
          ))}
        </div>
      }
    />
  );
}
