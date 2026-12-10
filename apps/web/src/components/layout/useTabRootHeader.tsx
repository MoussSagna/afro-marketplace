import type { ReactNode } from 'react';
import { useInView } from '@/hooks/useInView';
import { useIsPhone } from '@/hooks/useIsPhone';
import { MOBILE_PAGE_HEADER_HEIGHT, MobilePageHeader } from './MobilePageHeader';
import { useScrolledPast } from './useScrolledPast';

/**
 * Pour la page RACINE d'un onglet sur téléphone (Favoris, Événements, Profil), comme les grands titres des apps
 * iOS : en haut, rien de fixe, seulement le grand titre de la page ; quand il sort de l'écran, une barre fine
 * apparaît en fondu avec le titre au centre (et les `actions` à droite), puis disparaît quand il revient.
 * Pas de Retour : la barre d'onglets du bas sert à naviguer. Pas de place réservée : la page garde son haut.
 *
 * Renvoie `header` (à poser dans la page) et `titleRef` (sur le grand titre, en général le h1). La hauteur de la
 * barre est retirée de la zone observée : un titre passé dessous compte comme sorti. Ordinateur et tablette : rien.
 * Page de détail : `usePhonePageHeader` ou `MobilePageHeader` (`conventions.md`).
 */
export function useTabRootHeader({
  title,
  actions,
  enabled = true,
}: {
  title: string;
  actions?: ReactNode;
  /** Faux : pas de barre (ex. « Mon compte » d'un prestataire, qui garde la navbar du haut). */
  enabled?: boolean;
}) {
  const isPhone = useIsPhone();
  const [titleRef, titleInView] = useInView<HTMLElement>(
    `-${MOBILE_PAGE_HEADER_HEIGHT}px 0px 0px 0px`,
  );
  // Un titre tout en haut de la page (« Mes événements ») est déjà dans les 64 px de la barre avant tout
  // défilement : en haut de la page, la barre reste cachée quoi qu'il arrive (rien de fixe en haut).
  const scrolled = useScrolledPast(0);
  const header =
    isPhone && enabled ? (
      <MobilePageHeader
        title={title}
        showTitle={scrolled && !titleInView}
        actions={actions}
        revealOnScroll
        // Ne compte pas comme un en-tête de page : sur ces pages, la navbar est déjà absente (barre d'onglets) et
        // l'en-tête de secours ne s'affiche pas (il y a des onglets). S'enregistrer masquerait en revanche la
        // navbar d'un prestataire, s'il en avait une sur la même page.
        registers={false}
        testId="tab-root-header"
      />
    ) : null;
  return { header, titleRef };
}
