import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/theme/useTheme';
import { DynamicHeader, HeaderButton } from './DynamicHeader';
import type { DynamicHeaderState } from './useDynamicHeader';

type DynamicVendorHeaderProps = DynamicHeaderState & {
  title: string;
  onBack(): void;
  isFavorite?: boolean;
  /** Absent : pas de cœur (un prestataire qui regarde sa propre page). */
  onToggleFavorite?(): void;
};

/**
 * Le header dynamique des fiches prestataires : Retour et Favori (le cœur).
 * Ne connaît aucun prestataire : il reçoit un titre, l'état du favori et deux actions.
 */
export function DynamicVendorHeader({
  isFavorite = false,
  onToggleFavorite,
  ...header
}: DynamicVendorHeaderProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <DynamicHeader
      {...header}
      actions={
        onToggleFavorite ? (
          <HeaderButton
            label={t(isFavorite ? 'favorites.remove' : 'favorites.add', { name: header.title })}
            tone="dark"
            selected={isFavorite}
            onPress={onToggleFavorite}
          >
            <Heart
              size={21}
              strokeWidth={2}
              color="#fff"
              fill={isFavorite ? colors.primary : 'transparent'}
            />
          </HeaderButton>
        ) : undefined
      }
    />
  );
}
