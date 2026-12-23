import { EVENT_GUEST_IMPORT_MAX, openGuestCsv, type GuestCsvFileError } from '@afro/common';

/* Ce que partagent les étapes de l'import CSV des invités : lecture du fichier, étapes, classes du corps et du pied. */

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

const FILE_ERRORS: Record<GuestCsvFileError, (lines?: number) => string> = {
  notCsv: () =>
    'Ce fichier n’est pas un CSV. Dans Excel ou Google Sheets : « Enregistrer sous » ou « Télécharger » au format CSV.',
  tooBig: () => 'Ce fichier dépasse 1 Mo. Coupe-le en plusieurs fichiers.',
  empty: () =>
    'Ce fichier ne contient aucun invité : la première ligne donne les titres des colonnes, les suivantes un invité chacune.',
  tooManyLines: (lines) =>
    `Ce fichier a ${lines} lignes : ${EVENT_GUEST_IMPORT_MAX} au maximum. Coupe-le en plusieurs fichiers.`,
};

/** Lit et contrôle le fichier choisi (`openGuestCsv`, commun avec l'app) : sinon le message à afficher. */
export async function loadFile(file: File): Promise<LoadedFile | string> {
  const result = await openGuestCsv({
    name: file.name,
    size: file.size,
    read: async () => new Uint8Array(await file.arrayBuffer()),
  });
  if ('error' in result) return FILE_ERRORS[result.error](result.lines);
  const { name, headers, rows, separator } = result.file;
  return {
    name,
    headers: headers.map((h, i) => h || `Colonne ${i + 1}`),
    rows,
    separator: separator === '\t' ? 'tabulation' : `« ${separator} »`,
  };
}

export const body = 'flex-1 overflow-y-auto px-6 py-5 max-md:px-4';
export const footer =
  'flex flex-wrap items-center justify-between gap-3 border-t bg-[#fcf6ef] px-6 py-4 text-sm text-muted-foreground max-md:flex-col-reverse max-md:items-stretch max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))] max-md:text-center';
