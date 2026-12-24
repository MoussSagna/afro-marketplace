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

/** Les caractères 0x80 à 0x9F de Windows-1252 (« € », « ’ », « … ») ; les autres sont ceux d'Unicode. */
const WINDOWS_1252 =
  '\u20AC\u0081\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u008D\u017D\u008F' +
  '\u0090\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u009D\u017E\u0178';

/** Le texte UTF-8 de ces octets, ou `null` si ce n'est pas de l'UTF-8 valide. */
function decodeUtf8(bytes: Uint8Array): string | null {
  let text = '';
  for (let i = 0; i < bytes.length;) {
    const first = bytes[i++]!;
    if (first < 0x80) {
      text += String.fromCharCode(first);
      continue;
    }
    // Le premier octet dit combien d'octets suivent (1 à 3), chacun de la forme 10xxxxxx.
    const extra = first >= 0xf0 ? 3 : first >= 0xe0 ? 2 : 1;
    if (first < 0xc2 || first > 0xf4 || i + extra > bytes.length) return null;
    let code = first & (0x3f >> extra);
    for (let k = 0; k < extra; k++) {
      const next = bytes[i++]!;
      if ((next & 0xc0) !== 0x80) return null;
      code = (code << 6) | (next & 0x3f);
    }
    if (code > 0x10ffff) return null;
    text += String.fromCodePoint(code);
  }
  return text;
}

/**
 * Le texte d'un fichier CSV : UTF-8 (Google Sheets, Numbers, Excel « CSV UTF-8 »), sinon Windows-1252 (« CSV »
 * d'Excel sous Windows), pour que les accents restent lisibles dans les deux cas. Écrit ici, sans `TextDecoder` :
 * le moteur JavaScript de l'app ne connaît pas Windows-1252.
 */
export function decodeCsv(bytes: Uint8Array): string {
  const utf8 = decodeUtf8(bytes);
  if (utf8 !== null) return utf8;
  let text = '';
  for (const byte of bytes) {
    text += byte >= 0x80 && byte < 0xa0 ? WINDOWS_1252[byte - 0x80] : String.fromCharCode(byte);
  }
  return text;
}
