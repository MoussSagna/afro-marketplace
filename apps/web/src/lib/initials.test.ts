import { describe, expect, it } from 'vitest';
import { initialsOf, personInitials } from './initials';

describe('initialsOf', () => {
  it('prend la première lettre des deux premiers mots', () => {
    expect(initialsOf('Kompa Vibes Haïti')).toBe('KV');
    expect(initialsOf('Aïssatou D.')).toBe('AD');
    expect(initialsOf('kévin j.')).toBe('KJ');
  });

  it('ignore les petits mots et ce qui ne commence pas par une lettre', () => {
    expect(initialsOf('Saveurs de Dakar')).toBe('SD');
    expect(initialsOf('Maison de la Teranga')).toBe('MT');
    expect(initialsOf('Show & Danse')).toBe('SD');
  });

  it('renvoie « ? » pour un nom vide', () => {
    expect(initialsOf('')).toBe('?');
    expect(initialsOf('   ')).toBe('?');
  });
});

describe('personInitials', () => {
  it('assemble prénom et nom', () => {
    expect(personInitials('aïssatou', 'ndiaye')).toBe('AN');
    expect(personInitials('Moussa')).toBe('M');
    expect(personInitials()).toBe('?');
  });
});
