import {
  eventGuestsCsvFileName,
  eventGuestsToCsv,
  type EventGuest,
  type PlannedEvent,
} from '@afro/common';
import { useState } from 'react';
import { shareCsv } from '@/lib/shareCsv';

/** Exporter des invités en CSV (même fichier que le site). `failed` : le dernier essai a échoué. */
export function useExportGuests(event: PlannedEvent) {
  const [exporting, setExporting] = useState(false);
  const [failed, setFailed] = useState(false);

  /** Renvoie `false` si le fichier n'a pas pu être partagé. */
  async function exportGuests(guests: readonly EventGuest[], options?: { selection: boolean }) {
    setExporting(true);
    setFailed(false);
    try {
      await shareCsv(eventGuestsCsvFileName(event.name, options), eventGuestsToCsv(guests));
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      setExporting(false);
    }
  }

  return { exportGuests, exporting, failed };
}
