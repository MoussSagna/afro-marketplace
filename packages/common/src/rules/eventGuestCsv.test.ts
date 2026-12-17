import { describe, expect, it } from 'vitest';
import type { EventGuest } from '../types';
import { EVENT_GUEST_CSV_HEADERS, eventGuestsCsvFileName, eventGuestsToCsv } from './eventGuestCsv';

const guest = (fields: Partial<EventGuest>): EventGuest => ({
  id: 'g1',
  eventId: 'evt',
  firstName: 'Aminata',
  lastName: 'Diop',
  status: 'confirmed',
  companions: 1,
  children: 2,
  createdAt: '2026-12-31T23:30:00.000Z',
  updatedAt: '2026-12-31T23:30:00.000Z',
  ...fields,
});

describe('eventGuestsToCsv', () => {
  it('en-têtes puis une ligne par invité, réponse en toutes lettres, date à l’heure de Paris', () => {
    const csv = eventGuestsToCsv([
      guest({
        email: 'aminata.diop@gmail.com',
        phone: '+33 6 12 34 56 78',
        group: 'Famille Ndiaye',
        notes: 'Sans porc',
      }),
      guest({
        id: 'g2',
        firstName: 'Sékou',
        lastName: 'Camara',
        status: 'pending',
        companions: 0,
        children: 0,
      }),
    ]);
    const [head, first, second] = csv.split('\r\n');
    expect(head).toBe(EVENT_GUEST_CSV_HEADERS.join(';'));
    expect(first).toBe(
      'Aminata;Diop;aminata.diop@gmail.com;+33 6 12 34 56 78;Famille Ndiaye;Confirmé;1;2;Sans porc;01/01/2027',
    );
    expect(second).toBe('Sékou;Camara;;;;En attente;0;0;;01/01/2027');
  });

  it('une liste vide donne seulement les en-têtes', () => {
    expect(eventGuestsToCsv([])).toBe(EVENT_GUEST_CSV_HEADERS.join(';'));
  });
});

describe('eventGuestsCsvFileName', () => {
  it('nom de l’événement sans accents ; suffixe pour une sélection', () => {
    expect(eventGuestsCsvFileName('Mariage de Aïssatou')).toBe('invites-mariage-de-aissatou.csv');
    expect(eventGuestsCsvFileName('Mariage de Aïssatou', { selection: true })).toBe(
      'invites-mariage-de-aissatou-selection.csv',
    );
    expect(eventGuestsCsvFileName('!!!')).toBe('invites.csv');
  });
});
