import { Share2 } from 'lucide-react';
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
}: ProviderMobileHeaderProps) {
  return (
    <MobilePageHeader
      title={providerName}
      showTitle={showTitle}
      onBack={onBack}
      testId="provider-mobile-header"
      titleTestId="provider-sticky-title"
      actions={
        <>
          <MobileHeaderButton aria-label={`Partager la fiche de ${providerName}`} onClick={onShare}>
            <Share2 className="size-5" strokeWidth={2.2} aria-hidden />
          </MobileHeaderButton>
          {!preview && <FavoriteButton providerId={providerId} providerName={providerName} />}
        </>
      }
    />
  );
}
