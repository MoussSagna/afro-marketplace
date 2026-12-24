import { EVENT_GUEST_IMPORT_MAX } from '../schemas';
import { decodeCsv, parseCsv, type ParsedCsv } from '../utils/csv';

/*
 * Étape 1 de l'import CSV des invités, la même sur le site et dans l'app : contrôler et lire le fichier choisi.
 */

/** Un fichier CSV au plus de 1 Mo (une liste de 1 000 invités en fait bien moins). */
const MAX_FILE_BYTES = 1024 * 1024;

/** Le fichier choisi : son nom, sa taille, et de quoi lire ses octets (seulement si la taille convient). */
export interface CsvFileSource {
  name: string;
  size: number;
  read(): Promise<Uint8Array>;
}

export interface GuestCsvFile {
  name: string;
  /** Les titres des colonnes ; « » si la colonne n'en a pas. */
  headers: string[];
  rows: string[][];
  separator: ParsedCsv['separator'];
}

/** Pourquoi le fichier est refusé ; chaque écran a son texte. */
export type GuestCsvFileError = 'notCsv' | 'tooBig' | 'empty' | 'tooManyLines';

export type GuestCsvFileResult =
  { file: GuestCsvFile } | { error: GuestCsvFileError; lines?: number };

/** Lit et contrôle le fichier choisi. Rejette seulement si ses octets ne peuvent pas être lus. */
export async function openGuestCsv(source: CsvFileSource): Promise<GuestCsvFileResult> {
  if (!/\.(csv|txt)$/i.test(source.name)) return { error: 'notCsv' };
  if (source.size > MAX_FILE_BYTES) return { error: 'tooBig' };
  const { rows, separator } = parseCsv(decodeCsv(await source.read()));
  const [headers, ...data] = rows;
  if (!headers || data.length === 0) return { error: 'empty' };
  if (data.length > EVENT_GUEST_IMPORT_MAX) return { error: 'tooManyLines', lines: data.length };
  return {
    file: { name: source.name, headers: headers.map((h) => h.trim()), rows: data, separator },
  };
}
