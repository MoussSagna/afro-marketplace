import { describe, expect, it } from 'vitest';
import { compactSummary } from './compactSummary';

describe('compactSummary : les deux lignes de la barre compacte', () => {
  it('sans critère : « Rechercher » et une invitation', () => {
    expect(compactSummary({})).toEqual({
      title: 'Rechercher',
      hint: 'Une inspiration, un prestataire…',
    });
  });

  it('catégorie et ville', () => {
    expect(compactSummary({ city: 'Paris' }, 'Traiteurs')).toEqual({
      title: 'Recherche en cours',
      hint: 'Traiteurs · Paris',
    });
  });

  it('tous les critères, dans l’ordre quoi · où · quand · invités, date sans le jour', () => {
    expect(
      compactSummary({ city: 'Paris', date: '2099-11-29', guests: 150 }, 'Traiteurs').hint,
    ).toBe('Traiteurs · Paris · 29 nov. · 150 invités');
  });

  it('un seul critère : pas de séparateur en trop ; « invité » au singulier', () => {
    expect(compactSummary({ guests: 1 }).hint).toBe('1 invité');
  });

  it('le mot-clé passe avant la catégorie ; les espaces seuls ne comptent pas', () => {
    expect(compactSummary({ q: 'Mariage', city: 'Lyon' }, 'Traiteurs').hint).toBe('Mariage · Lyon');
    expect(compactSummary({ q: '  ', city: ' ' }).title).toBe('Rechercher');
  });
});
