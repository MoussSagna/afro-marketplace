import { eventGuestImportRowSchema } from '../schemas';
import type {
  EventGuest,
  EventGuestImportDuplicates,
  EventGuestImportRow,
  EventGuestImportSkipReason,
  EventGuestStatus,
} from '../types';
import { toCsv } from '../utils/csv';
import { EVENT_GUEST_STATUS_LABELS } from '../utils/labels';
import { slugify } from '../utils/slugify';
import { planEventGuestImport } from './eventGuestImport';

/*
 * Export CSV des invités d'un événement (site aujourd'hui, app plus tard). Les colonnes sont celles
 * que l'import CSV saura relire : un export peut être corrigé dans un tableur puis réimporté.
 */

/** Les titres des colonnes, dans l'ordre du fichier. */
export const EVENT_GUEST_CSV_HEADERS = [
  'Prénom',
  'Nom',
  'E-mail',
  'Téléphone',
  'Groupe',
  'Réponse',
  'Accompagnants',
  'Enfants',
  'Alimentation ou commentaire',
  'Ajouté le',
] as const;

const dayFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

/** Le contenu du fichier (sans BOM), invités dans l'ordre reçu. Dates au format JJ/MM/AAAA (Paris). */
export function eventGuestsToCsv(guests: readonly EventGuest[]): string {
  return toCsv([
    EVENT_GUEST_CSV_HEADERS,
    ...guests.map((g) => [
      g.firstName,
      g.lastName,
      g.email,
      g.phone,
      g.group,
      EVENT_GUEST_STATUS_LABELS[g.status],
      g.companions,
      g.children,
      g.notes,
      dayFormatter.format(new Date(g.createdAt)),
    ]),
  ]);
}

/** « invites-mariage-de-aissatou.csv », ou « …-selection.csv » pour une sélection. */
export function eventGuestsCsvFileName(eventName: string, { selection = false } = {}): string {
  const base = ['invites', slugify(eventName)].filter(Boolean).join('-');
  return `${base}${selection ? '-selection' : ''}.csv`;
}

// ------------------------------------------------------------------- Import

/** Les champs qu'une colonne du fichier peut remplir (dans l'ordre des en-têtes de l'export). */
export const EVENT_GUEST_CSV_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'group',
  'status',
  'companions',
  'children',
  'notes',
] as const;
export type EventGuestCsvField = (typeof EVENT_GUEST_CSV_FIELDS)[number];

/** Le nom affiché de chaque champ (titres de l'export, choix de l'étape « Colonnes »). */
export const EVENT_GUEST_CSV_FIELD_LABELS: Record<EventGuestCsvField, string> = Object.fromEntries(
  EVENT_GUEST_CSV_FIELDS.map((field, i) => [field, EVENT_GUEST_CSV_HEADERS[i]!]),
) as Record<EventGuestCsvField, string>;

const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();

/** Les mots qui désignent chaque champ dans les titres de colonnes (français et anglais). */
const FIELD_WORDS: [EventGuestCsvField, RegExp][] = [
  ['firstName', /^(prenom|first name|firstname|given name|prenoms)$/],
  ['lastName', /^(nom|nom de famille|last name|lastname|surname|family name)$/],
  ['email', /(^| )(e ?mail|courriel|mail)( |$)/],
  ['phone', /(telephone|^tel( |$)|portable|mobile|phone|numero|gsm)/],
  ['companions', /(accompagn|^\+ ?1$|plus one|companion|conjoint)/],
  ['children', /(enfant|child|kid)/],
  ['status', /(reponse|statut|status|rsvp|presence|vient)/],
  ['group', /(groupe|group|table|famille|categorie|cote)/],
  ['notes', /(aliment|regime|allerg|comment|remarque|note|diet)/],
];

/** Le champ que désigne un titre de colonne (« Mail », « Portable », « Table / famille »…), sinon null. */
export function guessGuestCsvField(header: string): EventGuestCsvField | null {
  const words = simplify(header);
  if (words === '') return null;
  return FIELD_WORDS.find(([, pattern]) => pattern.test(words))?.[0] ?? null;
}

/** Le champ de chaque colonne, deviné d'après les titres ; un champ n'est pris qu'une fois. */
export function guessGuestCsvMapping(headers: readonly string[]): (EventGuestCsvField | null)[] {
  const taken = new Set<EventGuestCsvField>();
  return headers.map((header) => {
    const field = guessGuestCsvField(header);
    if (!field || taken.has(field)) return null;
    taken.add(field);
    return field;
  });
}

const STATUS_WORDS: [EventGuestStatus, RegExp][] = [
  ['confirmed', /^(confirme|confirmee|confirmes|confirmed|oui|yes|present|presente|vient)$/],
  ['declined', /^(decline|declinee|declines|declined|non|no|absent|absente|vient pas)$/],
  ['pending', /^(en attente|attente|peut etre|pending|maybe|sans reponse)$/],
];

/** « Confirmé », « oui », « yes »… → la réponse ; une cellule vide → undefined ; inconnu → null. */
export function parseGuestCsvStatus(cell: string): EventGuestStatus | undefined | null {
  const text = cell.trim();
  if (text === '') return undefined;
  if (text === '?') return 'pending';
  const words = simplify(text);
  return STATUS_WORDS.find(([, pattern]) => pattern.test(words))?.[0] ?? null;
}

/** Une ligne du fichier, lue : l'invité prêt pour l'import, ou les raisons du refus. */
export type EventGuestCsvLine =
  | { line: number; cells: string[]; row: EventGuestImportRow }
  | { line: number; cells: string[]; errors: string[] };

/** Les messages des erreurs propres au fichier (les autres viennent du schéma de l'invité). */
export const eventGuestCsvMessages = {
  statusUnknown: 'Réponse inconnue (Confirmé, En attente ou Décliné)',
  countInvalid: 'Nombre invalide',
} as const;

/**
 * Lit les lignes de données (sans la ligne des titres) avec le champ choisi pour chaque colonne.
 * `firstLine` : le numéro de la première ligne dans le fichier (2 après la ligne des titres).
 */
export function readGuestCsvLines(
  rows: readonly (readonly string[])[],
  mapping: readonly (EventGuestCsvField | null)[],
  firstLine = 2,
): EventGuestCsvLine[] {
  return rows.map((cells, index) => {
    const line = firstLine + index;
    const errors: string[] = [];
    const values: Record<string, unknown> = {};
    mapping.forEach((field, column) => {
      if (!field) return;
      const cell = cells[column] ?? '';
      if (field === 'status') {
        const status = parseGuestCsvStatus(cell);
        if (status === null) errors.push(eventGuestCsvMessages.statusUnknown);
        else values.status = status;
      } else if (field === 'companions' || field === 'children') {
        const text = cell.trim().replace(/^\+/, '');
        if (text === '') return;
        if (!/^\d+$/.test(text))
          errors.push(
            `${EVENT_GUEST_CSV_FIELD_LABELS[field]} : ${eventGuestCsvMessages.countInvalid.toLowerCase()}`,
          );
        else values[field] = Number(text);
      } else {
        values[field] = cell;
      }
    });
    const parsed = eventGuestImportRowSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as EventGuestCsvField;
        const message =
          field === 'companions' || field === 'children'
            ? `${EVENT_GUEST_CSV_FIELD_LABELS[field]} : ${issue.message.toLowerCase()}`
            : issue.message;
        if (!errors.includes(message)) errors.push(message);
      }
    }
    return errors.length > 0 || !parsed.success
      ? { line, cells: [...cells], errors }
      : { line, cells: [...cells], row: parsed.data };
  });
}

/** L'état d'une ligne à l'étape « Vérification » (ce que l'import en fera). */
export type EventGuestCsvLineState =
  | { kind: 'add' }
  | { kind: 'update'; guestId: string }
  | { kind: 'duplicate'; reason: EventGuestImportSkipReason; guestId?: string }
  | { kind: 'error'; errors: string[] };

/**
 * L'aperçu de l'import : l'état de chaque ligne lue, avec le même plan que le serveur
 * (`planEventGuestImport`) pour les lignes valides. `rows` : les lignes valides, à envoyer.
 */
export function previewGuestCsvImport(
  existing: readonly EventGuest[],
  lines: readonly EventGuestCsvLine[],
  duplicates: EventGuestImportDuplicates,
): { states: EventGuestCsvLineState[]; rows: EventGuestImportRow[] } {
  const rows = lines.flatMap((l) => ('row' in l ? [l.row] : []));
  const plan = planEventGuestImport(existing, rows, duplicates);
  let next = 0;
  const states = lines.map((l): EventGuestCsvLineState => {
    if ('errors' in l) return { kind: 'error', errors: l.errors };
    const item = plan[next++]!;
    if (item.action === 'add') return { kind: 'add' };
    if (item.action === 'update') return { kind: 'update', guestId: item.guestId };
    return {
      kind: 'duplicate',
      reason: item.reason,
      ...(item.guestId && { guestId: item.guestId }),
    };
  });
  return { states, rows };
}

/** Le fichier des lignes rejetées : les colonnes d'origine et une colonne « Erreur », à corriger. */
export function rejectedGuestCsvLines(
  headers: readonly string[],
  lines: readonly EventGuestCsvLine[],
): string | null {
  const rejected = lines.flatMap((l) =>
    'errors' in l ? [[...l.cells, l.errors.join(' ; ')]] : [],
  );
  return rejected.length > 0 ? toCsv([[...headers, 'Erreur'], ...rejected]) : null;
}

/** Le modèle à télécharger : les titres de l'export et deux exemples. */
export function eventGuestCsvTemplate(): string {
  return toCsv([
    EVENT_GUEST_CSV_HEADERS.slice(0, -1),
    [
      'Aminata',
      'Diop',
      'aminata.diop@exemple.fr',
      '06 12 34 56 78',
      'Famille',
      'Confirmé',
      1,
      2,
      'Sans porc',
    ],
    ['Sékou', 'Camara', '', '+221 77 123 45 67', 'Amis', 'En attente', 0, 0, ''],
  ]);
}
