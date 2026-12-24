import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { useFavoritesStore, useIsFavorite } from '@/stores/favorites';
import { FavoriteHeart } from './FavoriteHeart';
import { useHeartBeat } from './useHeartBeat';

/**
 * Le cœur posé sur la photo d'une carte (façon Airbnb) : ajoute le prestataire aux favoris, ou l'en retire.
 * Contour blanc sur un voile sombre (lisible sur toutes les photos), plein en couleur Wenzee quand il est actif.
 */
export function FavoriteButton({
  providerId,
  providerName,
  className,
}: {
  providerId: string;
  providerName: string;
  className?: string;
}) {
  const { t } = useTranslation();
  const active = useIsFavorite(providerId);
  const toggle = useFavoritesStore((state) => state.toggle);
  const { style, beat } = useHeartBeat();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(active ? 'favorites.remove' : 'favorites.add', { name: providerName })}
      accessibilityState={{ selected: active }}
      hitSlop={8}
      onPress={() => {
        if (!active) beat();
        toggle(providerId);
      }}
      className={className}
    >
      <FavoriteHeart active={active} size={24} emptyFill="rgba(0, 0, 0, 0.35)" style={style} />
    </Pressable>
  );
}
