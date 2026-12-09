import { ArrowLeft, Share2 } from 'lucide-react';
import { FavoriteButton } from '@/features/search/components/FavoriteButton';
import { cn } from '@/lib/utils';
import { useHidePhoneNavbar } from '@/stores/phoneNavbar';
import { useScrolledPast } from '../lib/useScrolledPast';
import { ProviderStickyTitle } from './ProviderStickyTitle';

/** Le fond de l'en-tête apparaît après 40 px de défilement. */
const SOLID_AFTER = 40;
/** La hauteur de l'en-tête (sans la zone de sécurité) : `useInView` du h1 la retire de la zone observée. */
export const PROVIDER_HEADER_HEIGHT = 64;

const ROUND_BUTTON =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-background/90 text-foreground shadow-card backdrop-blur-sm outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-ring active:scale-95 motion-reduce:transition-none';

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
 * L'en-tête de la fiche prestataire sur téléphone (moins de 768 px), comme dans l'app mobile ; il remplace
 * la navbar (`useHidePhoneNavbar`). Fixe en haut de l'écran, sous la zone de sécurité :
 * `[ Retour ]      Nom du prestataire      [ Partager ] [ Favoris ]`.
 *
 * - En haut de la page : transparent, les trois boutons ronds clairs posés sur la photo.
 * - Après 40 px de défilement : un fond crème flouté, une bordure et une ombre légères apparaissent en fondu
 *   (250 ms ; un calque derrière les boutons : aucun saut de mise en page).
 * - Le nom au centre : `ProviderStickyTitle`, piloté par la page (le h1 est-il visible ?).
 * Favoris : le cœur existant (`FavoriteButton`). Retour et Partager : fournis par la page.
 */
export function ProviderMobileHeader({
  providerId,
  providerName,
  showTitle,
  onBack,
  onShare,
  preview = false,
}: ProviderMobileHeaderProps) {
  useHidePhoneNavbar();
  const solid = useScrolledPast(SOLID_AFTER);

  return (
    <div
      data-testid="provider-mobile-header"
      data-solid={solid}
      className="fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] md:hidden"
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
        style={{ height: PROVIDER_HEADER_HEIGHT }}
      >
        <button type="button" aria-label="Retour" onClick={onBack} className={ROUND_BUTTON}>
          <ArrowLeft className="size-5" strokeWidth={2.2} aria-hidden />
        </button>
        <ProviderStickyTitle title={providerName} visible={showTitle} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Partager la fiche de ${providerName}`}
            onClick={onShare}
            className={ROUND_BUTTON}
          >
            <Share2 className="size-5" strokeWidth={2.2} aria-hidden />
          </button>
          {!preview && <FavoriteButton providerId={providerId} providerName={providerName} />}
        </div>
      </div>
    </div>
  );
}
