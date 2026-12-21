import { LANGUAGE_LABELS } from '@afro/common';

/**
 * Les langues du filtre « Langues parlées », dans l'ordre de la liste commune.
 * Le français n'y est pas : tous les prestataires le parlent, le cocher ne filtrerait rien.
 */
export const LANGUAGE_FILTER_OPTIONS = Object.entries(LANGUAGE_LABELS)
  .filter(([code]) => code !== 'fr')
  .map(([code, name]) => ({ code, name }));

/** Le nom d'une langue (« Wolof ») ; un code inconnu s'affiche tel quel. */
export function languageName(code: string): string {
  return LANGUAGE_LABELS[code] ?? code;
}

/** Ajoute ou retire une valeur d'une liste de filtres ; une liste vide devient `undefined`. */
export function toggleInList<T extends string>(list: T[] | undefined, value: T): T[] | undefined {
  const current = list ?? [];
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
  return next.length ? next : undefined;
}
