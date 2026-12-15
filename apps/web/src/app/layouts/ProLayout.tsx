import { Outlet } from 'react-router';
import { Navbar } from '@/components/layout/Navbar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ProSidebar } from './ProSidebar';

/**
 * Gabarit de l'espace prestataire.
 * - Ordinateur et tablette (refonte, sprint 1, 15/12/2026) : le menu latéral brun sur toute la hauteur
 *   (`ProSidebar`, avec le logo), sans navbar en haut, comme la maquette `maquette-espace-pro/`.
 * - Téléphone (15/12/2026, PR #171) : ni navbar ni menu, la barre d'onglets du bas du mode pro (posée par
 *   `Navbar`) : Tableau, Demandes, Messages, Agenda, Profil. « Avis » et « Mon profil » s'ouvrent depuis « Profil ».
 * V2-1a : un compte prestataire n'a que ce côté-là (plus de bouton « Passer en mode client »).
 */
export function ProLayout() {
  return (
    <div className="flex min-h-dvh">
      <ProSidebar className="sticky top-0 hidden h-dvh w-[272px] shrink-0 overflow-y-auto md:flex lg:w-[284px]" />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Téléphone seulement : la barre d'onglets du bas et l'en-tête de secours (la barre du haut est masquée). */}
        <Navbar spaceLabel="Espace pro" hideFromTablet />
        {/* Sur ordinateur, le contenu prend au moins toute la hauteur de l'écran : le pied de page reste
            sous la ligne de flottaison, même sur une page courte (demande de Mouss, 15/12/2026). */}
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 md:min-h-screen md:px-8 md:py-8 lg:px-10">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
