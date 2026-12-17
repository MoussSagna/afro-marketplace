import { Eye, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MobileHeaderButton, MobilePageHeader } from '@/components/layout/MobilePageHeader';
import { FavoriteButton } from '@/features/search/components/FavoriteButton';

interface ProviderMobileHeaderProps {
  providerId: string;
  providerName: string;
  /** Vrai quand le h1 de la fiche est sorti de l'écran : le nom s'affiche au centre. */
  showTitle: boolean;
  onBack(): void;
  onShare(): void;
  /** Aperçu par le prestataire lui-même (V2-1a) : pas de cœur des favoris. */
  preview?: boolean;
  /**
   * « Ma page publique » dans l'espace pro (sprint T7, 17/12/2026) : l'étiquette « Aperçu · vue client » au centre
   * tant que le nom n'y est pas, et le bouton Partager ouvre le panneau de partage (libellé « Partager ma page »).
   */
  previewBadge?: boolean;
}

/**
 * L'en-tête de la fiche prestataire sur téléphone : `MobilePageHeader` (fixe, transparent puis plein, nom au
 * centre, navbar masquée) avec deux actions à droite, Partager et Favoris (le cœur existant, `FavoriteButton`).
 * `[ Retour ]      Nom du prestataire      [ Partager ] [ Favoris ]`.
 */
export function ProviderMobileHeader({
  providerId,
  providerName,
  showTitle,
  onBack,
  onShare,
  preview = false,
  previewBadge = false,
}: ProviderMobileHeaderProps) {
  return (
    <MobilePageHeader
      title={providerName}
      showTitle={showTitle}
      onBack={onBack}
      testId="provider-mobile-header"
      titleTestId="provider-sticky-title"
      center={
        previewBadge && (
          <p
            data-testid="preview-badge"
            className={cn(
              'pointer-events-none absolute top-1/2 left-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-sidebar/80 px-3.5 py-2 text-[13px] font-extrabold whitespace-nowrap text-sidebar-foreground backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none',
              showTitle && 'opacity-0',
            )}
          >
            <Eye className="size-4 text-accent" strokeWidth={2.4} aria-hidden />
            Aperçu · vue client
          </p>
        )
      }
      actions={
        <>
          <MobileHeaderButton
            aria-label={previewBadge ? 'Partager ma page' : `Partager la fiche de ${providerName}`}
            onClick={onShare}
          >
            <Share2 className="size-5" strokeWidth={2.2} aria-hidden />
          </MobileHeaderButton>
          {!preview && <FavoriteButton providerId={providerId} providerName={providerName} />}
        </>
      }
    />
  );
}
