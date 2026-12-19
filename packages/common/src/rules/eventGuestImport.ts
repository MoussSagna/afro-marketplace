import type { z } from 'zod';
import type { eventGuestInputSchema } from '../schemas';
import type {
  EventGuest,
  EventGuestImportDuplicates,
  EventGuestImportRow,
  EventGuestImportSkipReason,
} from '../types';
import { findGuestDuplicates } from './eventGuest';

/*
 * L'import CSV des invités (PR 4) : ce que devient chaque ligne, sans réseau. Le faux serveur et
 * l'implémentation Supabase appliquent ce même plan (la base revérifie ensuite les doublons et le
 * maximum avec ses index et son trigger) ; l'écran de vérification l'affiche avant l'import.
 */

/** Un invité complet, prêt à être enregistré (valeurs par défaut appliquées). */
export type EventGuestImportValues = z.output<typeof eventGuestInputSchema>;

export type EventGuestImportPlanItem =
  | { action: 'add'; values: EventGuestImportValues }
  | { action: 'update'; guestId: string; values: EventGuestImportValues }
  | { action: 'skip'; reason: EventGuestImportSkipReason; guestId?: string };

/** Les valeurs d'une ligne ajoutée : les colonnes absentes prennent leur valeur par défaut. */
function addedValues(row: EventGuestImportRow): EventGuestImportValues {
  return {
    ...row,
    companions: row.companions ?? 0,
    children: row.children ?? 0,
    status: row.status ?? 'pending',
  };
}

/** Les valeurs d'un invité mis à jour : les colonnes remplies de la ligne, le reste inchangé. */
function mergedValues(guest: EventGuest, row: EventGuestImportRow): EventGuestImportValues {
  return {
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email ?? guest.email,
    phone: row.phone ?? guest.phone,
    group: row.group ?? guest.group,
    notes: row.notes ?? guest.notes,
    companions: row.companions ?? guest.companions,
    children: row.children ?? guest.children,
    status: row.status ?? guest.status,
  };
}

/**
 * Le plan d'un import, ligne par ligne, dans l'ordre du fichier. Un doublon se reconnaît à l'e-mail ou
 * au téléphone (normalisés), jamais au nom :
 * - doublon d'une ligne précédente du fichier : ignoré (`file`) ;
 * - doublon d'un invité existant : ignoré (`existing`) ou, avec `update`, cet invité est mis à jour
 *   (une seule fois par import ; les lignes suivantes pour lui sont ignorées comme `file`) ;
 * - e-mail d'un invité et téléphone d'un autre : ignoré (`conflict`), on ne choisit pas à sa place.
 */
export function planEventGuestImport(
  existing: readonly EventGuest[],
  rows: readonly EventGuestImportRow[],
  duplicates: EventGuestImportDuplicates,
): EventGuestImportPlanItem[] {
  // Les invités tels qu'ils seront après les lignes précédentes ; « row:N » = ajouté par la ligne N.
  const pool: EventGuest[] = [...existing];
  const fromFile = new Set<string>();
  const asGuest = (id: string, values: EventGuestImportValues, base?: EventGuest): EventGuest => ({
    ...(base ?? { eventId: '', createdAt: '', updatedAt: '' }),
    ...values,
    id,
  });

  return rows.map((row, index): EventGuestImportPlanItem => {
    const found = findGuestDuplicates(pool, row);
    const matches = [
      ...new Set([found.email?.id, found.phone?.id].filter((id) => id !== undefined)),
    ];
    if (matches.length === 0) {
      const values = addedValues(row);
      const id = `row:${index}`;
      pool.push(asGuest(id, values));
      fromFile.add(id);
      return { action: 'add', values };
    }
    if (matches.some((id) => fromFile.has(id))) return { action: 'skip', reason: 'file' };
    if (matches.length > 1) return { action: 'skip', reason: 'conflict' };
    const guestId = matches[0]!;
    if (duplicates === 'skip') return { action: 'skip', reason: 'existing', guestId };
    const guest = pool.find((g) => g.id === guestId)!;
    const values = mergedValues(guest, row);
    // L'e-mail ou le téléphone gardés de l'invité ne doivent pas être ceux d'un autre.
    const clash = findGuestDuplicates(pool, values, guestId);
    if (clash.email || clash.phone) return { action: 'skip', reason: 'conflict', guestId };
    pool.splice(pool.indexOf(guest), 1, asGuest(guestId, values, guest));
    fromFile.add(guestId);
    return { action: 'update', guestId, values };
  });
}
