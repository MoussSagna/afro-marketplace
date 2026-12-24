import { View } from 'react-native';
import { Photo, Text } from '@/components/ui';
import { cn, initials } from '@/lib/cn';

/** Des couleurs chaudes pour les initiales, les mêmes que la messagerie du site. */
const FACE_COLORS = ['#8a4b2a', '#c2611f', '#4a3428', '#a8660b', '#5e6b3a', '#7b1e0e'];

/** Toujours la même couleur pour une personne. */
const faceColor = (id: string) =>
  FACE_COLORS[[...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % FACE_COLORS.length];

/**
 * Photo ronde (expo-image, mise en cache), ou les initiales : sur fond sable, ou de la couleur de la personne si on
 * donne `colorId` (les clients, qui ont rarement une photo). Décorative : le nom est lu à côté.
 */
export function PersonAvatar({
  name,
  uri,
  size,
  colorId,
}: {
  name: string;
  uri?: string;
  size: number;
  colorId?: string;
}) {
  const box = { width: size, height: size };
  if (uri) return <Photo uri={uri} className="rounded-full" style={box} />;
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      className={cn('items-center justify-center rounded-full', !colorId && 'bg-secondary')}
      style={colorId ? [box, { backgroundColor: faceColor(colorId) }] : box}
    >
      <Text
        weight="bold"
        tone="primary"
        className={colorId ? 'text-white' : undefined}
        style={{ fontSize: size * 0.38 }}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
