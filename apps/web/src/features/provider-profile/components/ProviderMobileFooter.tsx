import { formatPrice } from '@afro/common';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

interface ProviderMobileFooterProps {
  /** Le prix « à partir de », en centimes ; absent si tout est sur devis. */
  priceFrom?: number;
  /** Le formulaire de demande de devis existant (Q1). */
  requestUrl: string;
  /**
   * À la place de « Demander un devis » : « Ma page publique » (sprint T7) y met « Modifier ma fiche ».
   */
  action?: ReactNode;
}

/**
 * Le pied de la fiche prestataire sur téléphone (moins de 768 px), comme dans l'app mobile :
 * fixe en bas de l'écran sur toute la largeur, « À partir de » et le prix à gauche, « Demander un devis » à droite.
 * Il respecte la zone de sécurité du bas ; `data-provider-footer` réserve sa place sous la page (index.css),
 * pour qu'il ne cache jamais la fin du contenu.
 */
export function ProviderMobileFooter({ priceFrom, requestUrl, action }: ProviderMobileFooterProps) {
  return (
    <div
      data-provider-footer
      data-testid="provider-mobile-footer"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card shadow-[0_-6px_20px_rgb(43_26_18/0.08)] md:hidden"
    >
      <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <p className="flex min-w-0 flex-col">
          <span className="text-sm text-muted-foreground">
            {priceFrom === undefined ? 'Tarif' : 'À partir de'}
          </span>
          <span className="truncate text-lg leading-tight font-bold">
            {priceFrom === undefined ? 'Sur devis' : formatPrice(priceFrom)}
          </span>
        </p>
        {action ?? (
          <Button
            asChild
            variant="cta"
            size="lg"
            className="h-12 shrink-0 rounded-full px-6 text-base"
          >
            <Link to={requestUrl}>Demander un devis</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
