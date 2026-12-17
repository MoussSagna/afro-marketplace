/*
 * Écrire un fichier CSV lisible par Excel (France), Google Sheets et Numbers : séparateur « ; » (Excel
 * en français lit « , » comme une virgule décimale), lignes en CRLF, cellules entre guillemets si
 * besoin. Le fichier commence par un BOM (`CSV_BOM`) pour qu'Excel lise bien les accents (UTF-8).
 */

export const CSV_SEPARATOR = ';';
export const CSV_BOM = '\uFEFF';

type CsvValue = string | number | null | undefined;

/**
 * Une cellule sans danger : un tableur exécute une cellule qui commence par « = », « + », « - », « @ »
 * (ou une tabulation / un retour chariot) comme une formule. On la préfixe d'une apostrophe, sauf un
 * nombre ou un numéro de téléphone (« +33 6 12 34 56 78 ») qui ne contient que des chiffres et des
 * séparateurs : il ne peut rien appeler.
 */
function neutralize(text: string): string {
  if (!/^[=+\-@\t\r]/.test(text)) return text;
  if (/^[+-]?[\d\s.()-]+$/.test(text)) return text;
  return `'${text}`;
}

function cell(value: CsvValue, separator: string): string {
  if (value === null || value === undefined) return '';
  const text = typeof value === 'number' ? String(value) : neutralize(value);
  return text.includes(separator) || /["\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Le texte du fichier CSV (sans BOM) : une ligne par tableau, en-têtes compris. */
export function toCsv(rows: readonly (readonly CsvValue[])[], separator = CSV_SEPARATOR): string {
  return rows.map((row) => row.map((value) => cell(value, separator)).join(separator)).join('\r\n');
}
