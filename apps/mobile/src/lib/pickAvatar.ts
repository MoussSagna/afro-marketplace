import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';

/** Le côté de la photo de profil enregistrée, en pixels (comme le site : 400 px). */
export const AVATAR_SIZE = 400;

/**
 * Ouvre la photothèque du téléphone, laisse recadrer en carré, réduit la photo à 400 px
 * et la renvoie en « data URL » JPEG (comme le site au MVP ; Supabase Storage au lot 10).
 * `null` si la personne a fermé la photothèque sans choisir.
 * Pas de demande d'autorisation : la photothèque système (iOS 14+, Android 13+) n'en a pas besoin.
 */
export async function pickAvatar(): Promise<string | null> {
  const result = await launchImageLibraryAsync({
    mediaTypes: 'images',
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const image = await ImageManipulator.manipulate(asset.uri)
    .resize({ width: AVATAR_SIZE })
    .renderAsync();
  const saved = await image.saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });
  if (!saved.base64) throw new Error('Image illisible');
  return `data:image/jpeg;base64,${saved.base64}`;
}
