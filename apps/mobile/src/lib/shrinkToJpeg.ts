import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Réduit une image du téléphone (`null` : garde sa taille) et l'enregistre en JPEG. Donne son fichier, dans le cache
 * de l'app, et sa « data URL » (le texte de l'image, ce que l'API sait envoyer).
 */
export async function shrinkToJpeg(
  uri: string,
  size: { width: number } | { height: number } | null,
): Promise<{ uri: string; dataUrl: string }> {
  const context = ImageManipulator.manipulate(uri);
  if (size) context.resize(size);
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });
  if (!saved.base64) throw new Error('Image illisible');
  return { uri: saved.uri, dataUrl: `data:image/jpeg;base64,${saved.base64}` };
}
