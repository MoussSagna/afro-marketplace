import { EVENT_GUEST_IMPORT_MAX, parseCsv } from '@afro/common';

/* Ce que partagent les étapes de l'import CSV des invités : lecture du fichier, étapes, classes du corps et du pied. */

/** Un fichier CSV au plus de 1 Mo (une liste de 1 000 invités en fait bien moins). */
const MAX_FILE_BYTES = 1024 * 1024;
/** Les lignes montrées à l'étape « Vérification » (le compte, lui, porte sur tout le fichier). */
export const PREVIEW_LINES = 100;

export const STEPS = ['Fichier', 'Colonnes', 'Vérification', 'Terminé'] as const;
export type Step = 0 | 1 | 2 | 3;

export interface LoadedFile {
  name: string;
  headers: string[];
  rows: string[][];
  separator: string;
}

/**
 * Le texte d'un fichier CSV : UTF-8 (Google Sheets, Numbers, Excel « CSV UTF-8 »), sinon Windows-1252
 * (« CSV » d'Excel sous Windows), pour que les accents restent lisibles dans les deux cas.
 */
async function readFileText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

/** Lit et contrôle le fichier choisi : sinon le message à afficher. */
export async function loadFile(file: File): Promise<LoadedFile | string> {
  if (!/\.(csv|txt)$/i.test(file.name)) {
    return 'Ce fichier n’est pas un CSV. Dans Excel ou Google Sheets : « Enregistrer sous » ou « Télécharger » au format CSV.';
  }
  if (file.size > MAX_FILE_BYTES) return 'Ce fichier dépasse 1 Mo. Coupe-le en plusieurs fichiers.';
  const { rows, separator } = parseCsv(await readFileText(file));
  const [headers, ...data] = rows;
  if (!headers || data.length === 0) {
    return 'Ce fichier ne contient aucun invité : la première ligne donne les titres des colonnes, les suivantes un invité chacune.';
  }
  if (data.length > EVENT_GUEST_IMPORT_MAX) {
    return `Ce fichier a ${data.length} lignes : ${EVENT_GUEST_IMPORT_MAX} au maximum. Coupe-le en plusieurs fichiers.`;
  }
  return {
    name: file.name,
    headers: headers.map((h, i) => h.trim() || `Colonne ${i + 1}`),
    rows: data,
    separator: separator === '\t' ? 'tabulation' : `« ${separator} »`,
  };
}

export const body = 'flex-1 overflow-y-auto px-6 py-5 max-md:px-4';
export const footer =
  'flex flex-wrap items-center justify-between gap-3 border-t bg-[#fcf6ef] px-6 py-4 text-sm text-muted-foreground max-md:flex-col-reverse max-md:items-stretch max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:text-center';
