import { ArrowLeft } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useHidePhoneNavbar } from '@/stores/phoneNavbar';
import { StickyTitle } from './StickyTitle';
import { useScrolledPast } from './useScrolledPast';

/**
 * La hauteur de l'en-tête (sans la zone de sécurité). Une page s'en sert pour laisser la place en haut, pour
 * coller ses onglets dessous, et pour `useInView` du h1 (`rootMargin` qui retire cette hauteur).
 */
export const MOBILE_PAGE_HEADER_HEIGHT = 64;

/** Le bouton rond de l'en-tête : 44 px, fond clair flouté, lisible sur une photo comme sur un fond crème. */
export const MOBILE_HEADER_BUTTON_CLASS =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-background/90 text-foreground shadow-card backdrop-blur-sm outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-ring active:scale-95 motion-reduce:transition-none';

/**
 * Un bouton rond de l'en-tête (Retour, Partager, « ⋮ »…). Accepte `ref` et toutes les props d'un bouton :
 * il peut servir de déclencheur Radix (`<DropdownMenuTrigger asChild>`).
 */
export function MobileHeaderButton({
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  return <button type={type} className={cn(MOBILE_HEADER_BUTTON_CLASS, className)} {...props} />;
}

interface MobilePageHeaderProps {
  /** Le texte du centre (en général, le h1 de la page). */
  title: string;
  /** Vrai quand le h1 de la page est sorti de l'écran : le titre apparaît au centre. */
  showTitle: boolean;
  /** Absent : pas de bouton Retour (page racine d'un onglet), une place vide de la même largeur garde le titre centré. */
  onBack?: () => void;
  backLabel?: string;
  /** Les boutons de droite (des `MobileHeaderButton`). */
  actions?: ReactNode;
  /**
   * Un contenu posé au centre, sous le titre (ex. l'étiquette « Aperçu · vue client » de « Ma page publique »,
   * sprint T7) : à lui de se placer (`absolute`) et de disparaître quand le titre apparaît.
   */
  center?: ReactNode;
  /** Le fond apparaît après ce nombre de pixels de défilement. */
  solidAfter?: number;
  /** Pour les tests (la fiche prestataire garde ses identifiants). */
  testId?: string;
  titleTestId?: string;
  /** Faux pour l'en-tête de secours de la navbar : il ne se déclare pas comme en-tête de page. */
  registers?: boolean;
  /**
   * Page racine d'un onglet (`useTabRootHeader`) : en haut de la page, TOUTE la barre est invisible (pas seulement son
   * fond), ne prend aucun clic et est cachée aux lecteurs d'écran ; elle apparaît en fondu, fond plein, quand
   * `showTitle` est vrai (le h1 est sorti de l'écran), et disparaît quand il revient.
   */
  revealOnScroll?: boolean;
}

/**
 * L'en-tête d'une page plein écran sur téléphone (moins de 768 px), comme dans l'app mobile :
 * `[ Retour ]      Titre      [ actions ]`. Il remplace la navbar (`useHidePhoneNavbar`) tant qu'il est affiché.
 * Fixe en haut de l'écran, sous la zone de sécurité.
 *
 * - En haut de la page : transparent, les boutons ronds clairs posés sur le visuel de la page.
 * - Après `solidAfter` px de défilement : un fond crème flouté, une bordure et une ombre légères apparaissent en
 *   fondu (250 ms ; un calque derrière les boutons : aucun saut de mise en page).
 * - Le titre au centre : `StickyTitle`, piloté par la page (le h1 est-il visible ?).
 *
 * - `revealOnScroll` (page racine d'un onglet, sans Retour) : rien en haut ; la barre entière apparaît avec le titre.
 *
 * Toute page plein écran sur téléphone l'utilise : ne pas recopier l'en-tête (`conventions.md`).
 */
export function MobilePageHeader({
  title,
  showTitle,
  onBack,
  backLabel = 'Retour',
  actions,
  center,
  solidAfter = 40,
  testId = 'mobile-page-header',
  titleTestId,
  registers = true,
  revealOnScroll = false,
}: MobilePageHeaderProps) {
  useHidePhoneNavbar(registers);
  const scrolledPast = useScrolledPast(solidAfter);
  // Révélée au défilement : quand elle se montre, c'est toujours avec son fond plein.
  const solid = revealOnScroll || scrolledPast;
  const hidden = revealOnScroll && !showTitle;

  return (
    <div
      data-testid={testId}
      data-solid={solid}
      data-revealed={revealOnScroll ? !hidden : undefined}
      // Invisible : ni clic, ni lecteur d'écran, ni tabulation (`inert`) vers ses boutons.
      aria-hidden={hidden || undefined}
      inert={hidden}
      className={cn(
        'fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] md:hidden',
        revealOnScroll &&
          'transition-opacity duration-[250ms] ease-out motion-reduce:transition-none',
        hidden && 'pointer-events-none opacity-0',
      )}
    >
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 border-b border-border/70 bg-background/90 shadow-[0_4px_16px_rgb(43_26_18/0.06)] backdrop-blur-md transition-opacity duration-[250ms] motion-reduce:transition-none',
          solid ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div
        className="relative flex items-center justify-between px-3"
        style={{ height: MOBILE_PAGE_HEADER_HEIGHT }}
      >
        {onBack ? (
          <MobileHeaderButton aria-label={backLabel} onClick={onBack}>
            <ArrowLeft className="size-5" strokeWidth={2.2} aria-hidden />
          </MobileHeaderButton>
        ) : (
          // La place du bouton Retour : le titre reste centré, les actions restent à droite.
          <span
            aria-hidden
            data-testid="mobile-page-header-back-placeholder"
            className="size-11 shrink-0"
          />
        )}
        {center}
        <StickyTitle title={title} visible={showTitle} testId={titleTestId} />
        <div className="flex items-center gap-2">{actions}</div>
      </div>
    </div>
  );
}

/**
 * La place de l'en-tête fixe, dans le flux de la page (64 px + zone de sécurité) : pour une page dont le contenu
 * commence en haut, sans visuel qui passe dessous. Téléphone seulement.
 */
export function MobilePageHeaderSpacer() {
  return <div aria-hidden className="h-[calc(64px+env(safe-area-inset-top))] shrink-0 md:hidden" />;
}
