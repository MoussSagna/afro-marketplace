import { FILTER_LANGUAGES, LANGUAGE_LABELS } from '@afro/common';

/** Le nom d'une langue (« Wolof ») ; un code inconnu s'affiche tel quel. */
export function languageName(code: string): string {
  return LANGUAGE_LABELS[code] ?? code;
}

/** Les langues du filtre « Langues parlées » (la liste vient de `@afro/common`). */
export const LANGUAGE_FILTER_OPTIONS = FILTER_LANGUAGES.map((code) => ({
  code,
  name: languageName(code),
}));
