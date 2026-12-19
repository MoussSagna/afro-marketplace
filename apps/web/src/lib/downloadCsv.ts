import { CSV_BOM } from '@afro/common';

/**
 * Fait télécharger un fichier CSV par le navigateur (lien `download` sur un Blob), sans serveur.
 * Le BOM en tête permet à Excel de lire les accents.
 */
export function downloadCsv(fileName: string, csv: string) {
  const url = URL.createObjectURL(new Blob([CSV_BOM, csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  // Laisser au navigateur le temps de lancer le téléchargement avant de libérer le fichier.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
