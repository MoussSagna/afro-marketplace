import { Heart, Share } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useThemeColors } from '@/theme/useTheme';
import { DynamicHeader, HeaderButton } from './DynamicHeader';
import type { DynamicHeaderState } from './useDynamicHeader';

type DynamicVendorHeaderProps = DynamicHeaderState & {
  title: string;
  onBack(): void;
  /** Au centre, sur la photo (voir `DynamicHeader`). */
  badge?: ReactNode;
  onShare(): void;
  isFavorite?: boolean;
  /** Absent : pas de cœur (un prestataire qui regarde sa propre page). */
  onToggleFavorite?(): void;
};

/**
 * Le header dynamique des fiches prestataires : Retour, Partager et Favori (le cœur).
 * Ne connaît aucun prestataire : il reçoit un titre, l'état du favori et ses actions.
 */
export function DynamicVendorHeader({
  onShare,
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
        <View className="flex-row gap-2">
          <HeaderButton
            label={t('profile.share', { name: header.title })}
            tone="dark"
            onPress={onShare}
          >
            <Share size={20} strokeWidth={2} color="#fff" />
          </HeaderButton>
          {onToggleFavorite ? (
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
          ) : null}
        </View>
      }
    />
  );
}
