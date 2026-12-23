import { describe, expect, it } from 'vitest';
import { guestPartyLabel, guestsPage, namesList, pageCount, pageSelectionState } from './guestList';

describe('pages et affichage', () => {
  it('pages de 25 (au moins une page)', () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(25)).toBe(1);
    expect(pageCount(26)).toBe(2);
    const list = Array.from({ length: 30 }, (_, i) => i);
    expect(guestsPage(list, 2)).toEqual([25, 26, 27, 28, 29]);
  });

  it('accompagnants et enfants', () => {
    expect(guestPartyLabel({ companions: 0, children: 0 })).toBe('');
    expect(guestPartyLabel({ companions: 1, children: 2 })).toBe('+1 · 2 enfants');
    expect(guestPartyLabel({ companions: 0, children: 1 })).toBe('1 enfant');
  });
});

describe('sélection', () => {
  it('la case de la page : aucun, une partie, tous', () => {
    expect(pageSelectionState(['a', 'b'], new Set())).toBe('none');
    expect(pageSelectionState(['a', 'b'], new Set(['b', 'z']))).toBe('some');
    expect(pageSelectionState(['a', 'b'], new Set(['a', 'b']))).toBe('all');
  });

  it('les noms des invités choisis, en français', () => {
    expect(namesList(['Awa'])).toBe('Awa');
    expect(namesList(['Awa', 'Grace'])).toBe('Awa et Grace');
    expect(namesList(['Awa', 'Grace', 'Moussa'])).toBe('Awa, Grace et Moussa');
    expect(namesList(['A', 'B', 'C', 'D'])).toBe('A, B, C et 1 autre');
    expect(namesList(['A', 'B', 'C', 'D', 'E'])).toBe('A, B, C et 2 autres');
  });
});
