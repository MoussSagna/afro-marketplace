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

/** Un fichier CSV lu : ses lignes (cellules en texte brut) et le séparateur trouvé. */
export interface ParsedCsv {
  rows: string[][];
  separator: ';' | ',' | '\t';
}

/** Le séparateur le plus présent sur la première ligne, hors guillemets (« ; » si aucun). */
function detectSeparator(text: string): ParsedCsv['separator'] {
  const counts = { ';': 0, ',': 0, '\t': 0 };
  let quoted = false;
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    else if (!quoted && (char === '\n' || char === '\r')) break;
    else if (!quoted && char in counts) counts[char as keyof typeof counts] += 1;
  }
  const best = (Object.keys(counts) as ParsedCsv['separator'][]).reduce((a, b) =>
    counts[b] > counts[a] ? b : a,
  );
  return counts[best] > 0 ? best : CSV_SEPARATOR;
}

/**
 * Lit un fichier CSV (Excel, Google Sheets, Numbers, export de contacts) : séparateur « ; », « , » ou
 * tabulation deviné, cellules entre guillemets (avec « "" » et sauts de ligne), BOM et lignes vides
 * ignorés. Les cellules ne sont pas nettoyées (espaces gardés) : c'est le rôle des schémas.
 */
export function parseCsv(input: string): ParsedCsv {
  const text = input.startsWith(CSV_BOM) ? input.slice(1) : input;
  const separator = detectSeparator(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && cell === '') {
      quoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return { rows: rows.filter((r) => r.some((c) => c.trim() !== '')), separator };
}
