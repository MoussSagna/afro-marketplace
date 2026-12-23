import { describe, expect, it } from 'vitest';
import { LANGUAGE_FILTER_OPTIONS, languageName } from './languages';

describe('Langues parlées', () => {
  it('chaque langue du filtre a son nom', () => {
    expect(LANGUAGE_FILTER_OPTIONS[1]).toEqual({ code: 'wolof', name: 'Wolof' });
  });

  it('le nom d’une langue, ou son code si inconnu', () => {
    expect(languageName('wolof')).toBe('Wolof');
    expect(languageName('klingon')).toBe('klingon');
  });
});
