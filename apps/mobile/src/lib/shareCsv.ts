import { CSV_BOM } from '@afro/common';
import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

/**
 * Donner un fichier CSV : on l'écrit dans le cache de l'app, puis le panneau de partage du téléphone propose de
 * l'enregistrer, de l'envoyer ou de l'ouvrir dans un tableur. Rejette si le partage est impossible (fermer le
 * panneau sans rien choisir n'est pas une erreur).
 */
export async function shareCsv(fileName: string, content: string) {
  if (!(await isAvailableAsync())) throw new Error('Partage de fichiers indisponible');
  // Un dossier vidé à chaque fois : les listes déjà exportées ne s'accumulent pas dans le téléphone.
  const folder = new Directory(Paths.cache, 'exports');
  if (folder.exists) folder.delete();
  folder.create();
  const file = new File(folder, fileName);
  file.create();
  // Le BOM dit à Excel que le fichier est en UTF-8 (accents).
  file.write(CSV_BOM + content);
  await shareAsync(file.uri, {
    mimeType: 'text/csv',
    UTI: 'public.comma-separated-values-text',
    dialogTitle: fileName,
  });
}
