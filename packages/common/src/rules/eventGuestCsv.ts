import type { EventGuest } from '../types';
import { toCsv } from '../utils/csv';
import { EVENT_GUEST_STATUS_LABELS } from '../utils/labels';
import { slugify } from '../utils/slugify';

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
