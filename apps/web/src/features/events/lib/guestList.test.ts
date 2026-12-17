import type { EventGuest } from '@afro/common';
import { describe, expect, it } from 'vitest';
import {
  filterGuests,
  formatGuestDay,
  guestGroups,
  guestInitials,
  guestPartyLabel,
  guestsPage,
  hasGuestFilters,
  namesList,
  NO_GUEST_FILTERS,
  pageCount,
  pageSelectionState,
  sortGuests,
} from './guestList';

let next = 0;
function guest(
  fields: Partial<EventGuest> & Pick<EventGuest, 'firstName' | 'lastName'>,
): EventGuest {
  next += 1;
  return {
    id: `g${next}`,
    eventId: 'evt',
    status: 'pending',
    companions: 0,
    children: 0,
    createdAt: `2026-12-${String(next).padStart(2, '0')}T10:00:00.000Z`,
    updatedAt: `2026-12-${String(next).padStart(2, '0')}T10:00:00.000Z`,
    ...fields,
  };
}

const aminata = guest({
  firstName: 'Aminata',
  lastName: 'Diop',
  email: 'aminata.diop@gmail.com',
  phone: '06 12 34 56 78',
  group: 'Famille Ndiaye',
  status: 'confirmed',
});
const sekou = guest({ firstName: 'Sékou', lastName: 'Camara', group: 'Famille du marié' });
const grace = guest({ firstName: 'Grace', lastName: 'Kabongo', group: 'Amis', status: 'declined' });
const all = [aminata, sekou, grace];
const ids = (list: EventGuest[]) => list.map((g) => g.firstName);

describe('filterGuests', () => {
  it('sans filtre : tout le monde', () => {
    expect(filterGuests(all, NO_GUEST_FILTERS)).toHaveLength(3);
    expect(hasGuestFilters(NO_GUEST_FILTERS)).toBe(false);
  });

  it('cherche le nom dans les deux sens, sans accents ni majuscules', () => {
    const search = (query: string) => ids(filterGuests(all, { ...NO_GUEST_FILTERS, query }));
    expect(search('sekou')).toEqual(['Sékou']);
    expect(search('Diop Aminata')).toEqual(['Aminata']);
    expect(search('  CAMARA ')).toEqual(['Sékou']);
    expect(hasGuestFilters({ ...NO_GUEST_FILTERS, query: 'x' })).toBe(true);
  });

  it("cherche l'e-mail et le téléphone (par ses chiffres, quelle que soit l'écriture)", () => {
    const search = (query: string) => ids(filterGuests(all, { ...NO_GUEST_FILTERS, query }));
    expect(search('gmail')).toEqual(['Aminata']);
    expect(search('0612')).toEqual(['Aminata']);
    expect(search('34.56')).toEqual(['Aminata']);
    expect(search('zzz')).toEqual([]);
  });

  it('filtre par réponse et par groupe, combinés à la recherche', () => {
    expect(ids(filterGuests(all, { ...NO_GUEST_FILTERS, status: 'declined' }))).toEqual(['Grace']);
    expect(ids(filterGuests(all, { ...NO_GUEST_FILTERS, group: 'Famille du marié' }))).toEqual([
      'Sékou',
    ]);
    expect(filterGuests(all, { query: 'grace', status: 'confirmed', group: '' })).toEqual([]);
  });
});

describe('sortGuests', () => {
  it('par nom (A → Z), par ajout (récents d’abord), par réponse', () => {
    expect(ids(sortGuests(all, 'name'))).toEqual(['Sékou', 'Aminata', 'Grace']);
    expect(ids(sortGuests(all, 'recent'))).toEqual(['Grace', 'Sékou', 'Aminata']);
    expect(ids(sortGuests(all, 'status'))).toEqual(['Sékou', 'Aminata', 'Grace']);
  });

  it('ne modifie pas la liste reçue', () => {
    const copy = [...all];
    sortGuests(all, 'name');
    expect(all).toEqual(copy);
  });
});

describe('groupes, pages et affichage', () => {
  it('les groupes utilisés, une fois chacun, par ordre alphabétique', () => {
    expect(guestGroups([...all, guest({ firstName: 'A', lastName: 'B', group: 'Amis' })])).toEqual([
      'Amis',
      'Famille du marié',
      'Famille Ndiaye',
    ]);
  });

  it('pages de 25 (au moins une page)', () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(25)).toBe(1);
    expect(pageCount(26)).toBe(2);
    const list = Array.from({ length: 30 }, (_, i) => i);
    expect(guestsPage(list, 2)).toEqual([25, 26, 27, 28, 29]);
  });

  it('initiales, accompagnants et enfants, jour d’ajout', () => {
    expect(guestInitials(sekou)).toBe('SC');
    expect(guestPartyLabel({ companions: 0, children: 0 })).toBe('');
    expect(guestPartyLabel({ companions: 1, children: 2 })).toBe('+1 · 2 enfants');
    expect(guestPartyLabel({ companions: 0, children: 1 })).toBe('1 enfant');
    // 23 h 30 UTC le 31 décembre = 1er janvier à Paris.
    expect(formatGuestDay('2026-12-31T23:30:00.000Z')).toBe('1 janv.');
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
