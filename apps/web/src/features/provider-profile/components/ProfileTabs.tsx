import type { LucideIcon } from 'lucide-react';
import { FileText, Images, Layers, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { MOBILE_PAGE_HEADER_HEIGHT } from '@/components/layout/MobilePageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { PROFILE_TABS, type ProfileTab } from '../lib/profileTabs';
import { useStuck } from '../lib/useStuck';

const TAB_LABELS: Record<ProfileTab, { label: string; icon: LucideIcon }> = {
  presentation: { label: 'Présentation', icon: FileText },
  prestations: { label: 'Prestations', icon: Layers },
  galerie: { label: 'Galerie', icon: Images },
  avis: { label: 'Avis', icon: Star },
};

interface ProfileTabsProps {
  /** L'onglet affiché : un état React de la page (pas d'ancre, pas de défilement). */
  value: ProfileTab;
  onValueChange(tab: ProfileTab): void;
  /** Le contenu de chaque onglet : seul celui de l'onglet actif est rendu. */
  panels: Record<ProfileTab, ReactNode>;
  /** Placé entre la barre d'onglets et le contenu (le panneau de contact, à droite sur ordinateur). */
  aside: ReactNode;
  /** Juste sous la barre d'onglets, avant le contenu (le conseil « Visible seulement par toi », sprint T7). */
  notice?: ReactNode;
}

/**
 * Les 4 onglets de la fiche : Présentation, Prestations, Galerie, Avis.
 *
 * De vrais onglets accessibles (Tabs de Radix, via shadcn/ui) : `role="tablist"`, `role="tab"`,
 * `role="tabpanel"`, `aria-selected`, `aria-controls`, flèches ← → (et Début / Fin) pour passer
 * d'un onglet à l'autre, Tab pour entrer dans le contenu.
 * Changer d'onglet remplace le contenu sur place : la page ne défile pas.
 *
 * Mise en page : la barre d'onglets en haut, puis deux colonnes sur ordinateur (contenu | contact,
 * le contact collant au défilement) ; une seule colonne sur téléphone, le contact sous le contenu.
 * Téléphone : la barre d'onglets reste à l'écran au défilement (collante sous l'en-tête de la fiche) ; une fois
 * collée, elle s'étire sur toute la largeur de l'écran (bords droits, fond flouté), en 250 ms ;
 * rien d'animé avec « réduire les animations ». Ordinateur et tablette : inchangés.
 */
export function ProfileTabs({ value, onValueChange, panels, aside, notice }: ProfileTabsProps) {
  const [stuckRef, stuck] = useStuck(MOBILE_PAGE_HEADER_HEIGHT);

  return (
    <Tabs value={value} onValueChange={(tab) => onValueChange(tab as ProfileTab)} className="gap-0">
      {/* Même grille que le contenu : la barre a exactement la largeur de la carte en dessous.
          Téléphone : collante juste sous l'en-tête fixe de la fiche (64 px + zone de sécurité), le temps des onglets. */}
      <div ref={stuckRef} aria-hidden className="h-px" />
      <div
        data-testid="profile-tabs-bar"
        data-stuck={stuck}
        className={cn(
          'grid gap-8 max-md:sticky max-md:top-[calc(64px+env(safe-area-inset-top))] max-md:z-30 max-md:transition-[margin] max-md:duration-[250ms] max-md:ease-out max-md:motion-reduce:transition-none lg:grid-cols-[minmax(0,1fr)_344px]',
          // Collée : toute la largeur de l'écran (on annule les marges de la page : 16 px, 24 px dès 640 px).
          stuck && 'max-sm:-mx-4 sm:max-md:-mx-6',
        )}
      >
        <TabsList
          aria-label="Sections du profil"
          className={cn(
            'flex h-auto w-full min-w-0 gap-0.5 rounded-full border bg-card p-1 text-foreground shadow-card sm:gap-1',
            'max-md:transition-[border-radius,box-shadow,background-color,padding] max-md:duration-[250ms] max-md:ease-out max-md:motion-reduce:transition-none',
            stuck &&
              'max-md:rounded-none max-md:border-x-0 max-md:border-t-0 max-md:bg-background/95 max-md:px-3 max-md:py-1.5 max-md:shadow-[0_6px_16px_rgb(43_26_18/0.08)] max-md:backdrop-blur-md',
          )}
        >
          {PROFILE_TABS.map((tab) => {
            const { label, icon: Icon } = TAB_LABELS[tab];
            return (
              <TabsTrigger
                key={tab}
                value={tab}
                className="h-11 min-w-0 flex-auto gap-2 rounded-full border-0 px-2.5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-xs data-[state=active]:hover:bg-primary sm:flex-1 sm:px-4 sm:text-base [&_svg:not([class*='size-'])]:size-5 [&>svg]:hidden sm:[&>svg]:block"
              >
                <Icon aria-hidden />
                {label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>

      {notice && <div className="mt-4">{notice}</div>}
      <div className="mt-6 grid gap-8 max-md:mt-4 lg:grid-cols-[minmax(0,1fr)_344px]">
        <div className="min-w-0 rounded-2xl border bg-card p-5 shadow-card sm:p-7 lg:p-8">
          {PROFILE_TABS.map((tab) => (
            <TabsContent key={tab} value={tab} className="focus-visible:ring-0">
              {panels[tab]}
            </TabsContent>
          ))}
        </div>
        <div className="relative">
          {/* Collant dans sa cellule de grille : il ne peut pas descendre sur le pied de page. */}
          <div className="lg:sticky lg:top-24">{aside}</div>
        </div>
      </div>
    </Tabs>
  );
}
