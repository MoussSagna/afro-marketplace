import { Menu } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Navbar } from '@/components/layout/Navbar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AdminNotifications } from '@/features/admin/components/AdminNotifications';
import { AdminSidebar } from './AdminSidebar';

/**
 * Gabarit du back-office, aligné sur l'espace pro (17/12/2026) :
 * - ordinateur (dès 1024 px) : le menu latéral brun sur toute la hauteur (`AdminSidebar`, avec le logo, les
 *   pastilles et le compte), sans barre en haut ;
 * - téléphone et tablette : la barre brune « application » (☰, logo, cloche, compte) et, derrière ☰, le même menu
 *   brun dans un tiroir.
 * Pas de pied de page : c'est un outil de travail.
 */
export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  // La clé du fondu : la section (`/admin/prestataires/…` → `prestataires`), pas l'adresse complète.
  const section = useLocation().pathname.split('/')[2] ?? '';
  // Un lien choisi dans le tiroir le referme.
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest('a')) setDrawerOpen(false);
  };

  return (
    <div className="flex min-h-dvh">
      <AdminSidebar className="sticky top-0 hidden h-dvh shrink-0 overflow-y-auto lg:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          appShell
          hideFromDesktop
          spaceLabel="Back office admin"
          accountLabel="Admin"
          leading={
            <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
              <DialogTrigger
                aria-label="Ouvrir le menu d’administration"
                className="-ml-1 flex size-11 items-center justify-center rounded-full text-white transition-colors outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <Menu className="size-6" aria-hidden />
              </DialogTrigger>
              <DialogContent className="top-0 left-0 flex h-dvh w-[280px] max-w-[calc(100%-3rem)] translate-x-0 translate-y-0 rounded-none border-0 bg-sidebar p-0 text-white sm:max-w-[280px]">
                <DialogTitle className="sr-only">Menu d’administration</DialogTitle>
                <DialogDescription className="sr-only">
                  Les pages du back-office Wenzee
                </DialogDescription>
                <div onClick={closeOnLink} className="flex min-h-0 w-full flex-1">
                  <AdminSidebar inDrawer className="w-full overflow-y-auto" />
                </div>
              </DialogContent>
            </Dialog>
          }
        >
          <AdminNotifications />
          <span aria-hidden className="mx-1 hidden h-8 w-px bg-white/25 sm:block" />
        </Navbar>
        {/* Fondu CSS (tw-animate-css), sans déplacement ; coupé par « réduire les animations ». */}
        <main
          key={section}
          className="min-w-0 flex-1 animate-in px-4 pt-6 pb-16 duration-300 fade-in motion-reduce:animate-none sm:px-6 sm:pt-8 lg:px-10 lg:pt-10 lg:pb-20"
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
