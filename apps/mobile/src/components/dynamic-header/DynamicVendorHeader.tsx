import { Share } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { FavoriteHeart } from '@/features/favorites/FavoriteHeart';
import { useHeartBeat } from '@/features/favorites/useHeartBeat';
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
  const { style, beat } = useHeartBeat();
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
              onPress={() => {
                if (!isFavorite) beat();
                onToggleFavorite();
              }}
            >
              <FavoriteHeart active={isFavorite} size={21} emptyFill="transparent" style={style} />
            </HeaderButton>
          ) : null}
        </View>
      }
    />
  );
}
