import { openGuestCsv, type GuestCsvFileResult } from '@afro/common';
import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';

/**
 * Choisir un fichier CSV sur le téléphone (Fichiers, Drive…) et le lire. `null` : la personne a fermé la fenêtre
 * sans choisir. Rejette si le fichier ne peut pas être lu.
 */
export async function pickGuestCsv(): Promise<GuestCsvFileResult | null> {
  const picked = await getDocumentAsync({
    // Tous les fichiers : selon l'appli d'origine, Android donne aux CSV des types très différents et les
    // griserait. Un autre format est refusé juste après, avec une explication.
    type: '*/*',
    copyToCacheDirectory: true,
  });
  const asset = picked.canceled ? undefined : picked.assets[0];
  if (!asset) return null;
  const copy = new File(asset.uri);
  try {
    return await openGuestCsv({
      name: asset.name,
      size: asset.size ?? copy.size,
      read: () => copy.bytes(),
    });
  } finally {
    // C'est la copie faite dans le cache (des coordonnées d'invités) : on ne la garde pas.
    if (copy.exists) copy.delete();
  }
}
