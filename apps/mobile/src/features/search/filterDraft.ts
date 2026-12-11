import {
  draftChanges as commonDraftChanges,
  draftFrom as commonDraftFrom,
  PANEL_DRAFT_KEYS,
  type FiltersDraft,
  type ProviderSearchFilters,
} from '@afro/common';

/**
 * Ce que règle le panneau des filtres : les filtres QUE LE MOTEUR CONNAÎT (une catégorie, une ville,
 * une date, un budget, une note minimale, des origines, le tri, les profils vérifiés). Le texte (q) et
 * les invités restent dans la recherche plein écran (la pilule).
 * La logique du brouillon est partagée avec le site (`@afro/common`, `utils/filterDraft.ts`).
 */
export type { FiltersDraft };
export const DRAFT_KEYS = PANEL_DRAFT_KEYS;

/** Le brouillon de départ : une COPIE des filtres en cours (rien n'est appliqué avant validation). */
export function draftFrom(filters: ProviderSearchFilters): FiltersDraft {
  return commonDraftFrom(filters, PANEL_DRAFT_KEYS);
}

/** Ce que « Afficher les résultats » envoie : chaque filtre du panneau, présent ou remis à `undefined`. */
export function draftChanges(draft: FiltersDraft): Partial<ProviderSearchFilters> {
  return commonDraftChanges(draft, PANEL_DRAFT_KEYS);
}

/** Un jour local au format ISO (« 2026-12-05 »). */
function iso(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Le samedi de « Ce week-end » (aujourd'hui si on est samedi, demain si on est dimanche… on prend
 * le samedi qui vient ; le dimanche, celui de la semaine suivante), et celui du « Week-end prochain ».
 * Le moteur ne cherche qu'UNE date : le raccourci choisit le samedi.
 */
export function weekendDates(today = new Date()): { thisWeekend: string; nextWeekend: string } {
  const day = today.getDay(); // 0 = dimanche … 6 = samedi
  const toSaturday = (6 - day + 7) % 7;
  const saturday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + toSaturday);
  const next = new Date(saturday.getFullYear(), saturday.getMonth(), saturday.getDate() + 7);
  return { thisWeekend: iso(saturday), nextWeekend: iso(next) };
}
