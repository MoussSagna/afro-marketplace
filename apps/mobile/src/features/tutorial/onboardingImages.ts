import type { ImageProps } from 'expo-image';
import party from '../../../assets/images/evenements/soiree.webp';
import couple from '../../../assets/images/evenements/anniversaire.webp';
import wedding from '../../../assets/images/evenements/mariage.webp';

export interface OnboardingImage {
  source: ImageProps['source'];
  /** La partie de la photo à garder à l'écran, de 0 % (à gauche) à 100 % (à droite). */
  position: ImageProps['contentPosition'];
}

/**
 * Les photos de l'onboarding, une par page. Pour en changer : poser la nouvelle image dans
 * assets/images/ (en hauteur, au moins 1200 × 1500, format .webp) et remplacer son `import` ici.
 */
export const ONBOARDING_IMAGES: Record<'client' | 'provider', readonly OnboardingImage[]> = {
  client: [
    { source: party, position: { left: '50%', top: 0 } },
    { source: couple, position: { left: '48%', top: 0 } },
    { source: wedding, position: { left: '77%', top: 0 } },
  ],
  provider: [
    { source: wedding, position: { left: 0, top: 0 } },
    { source: couple, position: { left: 0, top: 0 } },
    { source: party, position: { left: 0, top: 0 } },
  ],
};
