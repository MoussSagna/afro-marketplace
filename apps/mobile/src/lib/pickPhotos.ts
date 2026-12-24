import { launchImageLibraryAsync } from 'expo-image-picker';
import { usesDemoData } from './api/client';
import { shrinkToJpeg } from './shrinkToJpeg';

/** Le plus grand côté d'une photo de galerie, en pixels (comme le site). */
export const PHOTO_MAX_SIZE = 1200;

export type PickedPhoto = { uri: string; width: number; height: number };

/**
 * Ouvre la photothèque pour choisir jusqu'à `limit` photos, dans l'ordre où on les touche.
 * Liste vide si la personne l'a fermée sans choisir. Pas d'autorisation à demander (voir `pickAvatar`).
 */
export async function pickPhotos(limit: number): Promise<PickedPhoto[]> {
  const result = await launchImageLibraryAsync({
    mediaTypes: 'images',
    allowsMultipleSelection: true,
    orderedSelection: true,
    selectionLimit: limit,
    quality: 1,
  });
  // Les vieux Android ignorent `selectionLimit`.
  return result.canceled ? [] : result.assets.slice(0, limit);
}

/**
 * L'adresse à enregistrer pour une photo choisie, réduite à 1200 px sans jamais l'agrandir.
 * En ligne : une « data URL », que l'API dépose dans Supabase Storage. En démo : le fichier du téléphone. La base de
 * démo tient dans une seule case d'AsyncStorage, qu'Android ne sait plus relire au-delà de 2 Mo environ.
 */
export async function photoUrl({ uri, width, height }: PickedPhoto): Promise<string> {
  const tooBig = Math.max(width, height) > PHOTO_MAX_SIZE;
  const size = width >= height ? { width: PHOTO_MAX_SIZE } : { height: PHOTO_MAX_SIZE };
  const photo = await shrinkToJpeg(uri, tooBig ? size : null);
  return usesDemoData ? photo.uri : photo.dataUrl;
}
