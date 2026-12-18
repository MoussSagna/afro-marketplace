import { describe, expect, it } from 'vitest';
import type { EventGuest } from '../types';
import { parseCsv } from '../utils/csv';
import {
  EVENT_GUEST_CSV_FIELDS,
  EVENT_GUEST_CSV_HEADERS,
  eventGuestCsvTemplate,
  eventGuestsCsvFileName,
  eventGuestsToCsv,
  guessGuestCsvMapping,
  parseGuestCsvStatus,
  previewGuestCsvImport,
  readGuestCsvLines,
  rejectedGuestCsvLines,
} from './eventGuestCsv';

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

describe('import : colonnes devinées', () => {
  it('reconnaît les titres courants (français, anglais, export de Wenzee)', () => {
    expect(
      guessGuestCsvMapping([
        'Prénom',
        'NOM',
        'Mail',
        'Portable',
        'Table / famille',
        'Nb accompagnants',
        'Enfants',
        'Remarques',
        'Date naissance',
        'RSVP',
      ]),
    ).toEqual([
      'firstName',
      'lastName',
      'email',
      'phone',
      'group',
      'companions',
      'children',
      'notes',
      null,
      'status',
    ]);
    expect(guessGuestCsvMapping([...EVENT_GUEST_CSV_HEADERS])).toEqual([
      ...EVENT_GUEST_CSV_FIELDS,
      null,
    ]);
    expect(
      guessGuestCsvMapping([
        'First name',
        'Last name',
        'E-mail Address',
        'Mobile Phone',
        'Nom de famille',
      ]),
    ).toEqual(['firstName', 'lastName', 'email', 'phone', null]);
  });

  it('réponses en toutes lettres', () => {
    expect(
      ['Confirmé', 'oui', 'YES', 'Décliné', 'non', 'En attente', '?', '', 'bof'].map(
        parseGuestCsvStatus,
      ),
    ).toEqual([
      'confirmed',
      'confirmed',
      'confirmed',
      'declined',
      'declined',
      'pending',
      'pending',
      undefined,
      null,
    ]);
  });
});

describe('import : lecture des lignes', () => {
  const mapping = guessGuestCsvMapping(['Prénom', 'Nom', 'E-mail', 'Réponse', 'Accompagnants']);

  it('une ligne valide devient un invité ; colonnes vides = absentes', () => {
    expect(readGuestCsvLines([[' Awa ', 'Diop', '', 'oui', '+1']], mapping)).toEqual([
      {
        line: 2,
        cells: [' Awa ', 'Diop', '', 'oui', '+1'],
        row: { firstName: 'Awa', lastName: 'Diop', status: 'confirmed', companions: 1 },
      },
    ]);
  });

  it('les erreurs de chaque ligne, avec son numéro dans le fichier', () => {
    const lines = readGuestCsvLines(
      [
        ['', 'Mbaye', 'mbaye@gmail.com', '', ''],
        ['Yacine', 'Kane', 'yacine.kane@', 'bof', 'deux'],
        ['Awa', 'Sow', '', '', '25'],
      ],
      mapping,
    );
    expect(lines.map((l) => ('errors' in l ? [l.line, ...l.errors] : [l.line]))).toEqual([
      [2, 'Indique le prénom de l’invité'],
      [
        3,
        'Réponse inconnue (Confirmé, En attente ou Décliné)',
        'Accompagnants : nombre invalide',
        'Cette adresse e-mail n’est pas valide',
      ],
      [4, 'Accompagnants : entre 0 et 20'],
    ]);
  });

  it('relit un export de Wenzee', () => {
    const csv = eventGuestsToCsv([
      {
        id: 'g1',
        eventId: 'e',
        firstName: 'Aminata',
        lastName: 'Diop',
        phone: '+33 6 12 34 56 78',
        status: 'declined',
        companions: 1,
        children: 2,
        notes: 'Sans porc; merci',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    ]);
    const [headers, ...rows] = parseCsv(csv).rows;
    const [line] = readGuestCsvLines(rows, guessGuestCsvMapping(headers!));
    expect(line).toMatchObject({
      row: {
        firstName: 'Aminata',
        lastName: 'Diop',
        phone: '+33 6 12 34 56 78',
        status: 'declined',
        companions: 1,
        children: 2,
        notes: 'Sans porc; merci',
      },
    });
  });
});

describe('import : aperçu, lignes rejetées, modèle', () => {
  const headers = ['Prénom', 'Nom', 'E-mail'];
  const existing = [
    {
      id: 'g1',
      eventId: 'e',
      firstName: 'Aminata',
      lastName: 'Diop',
      email: 'aminata@ex.fr',
      status: 'pending' as const,
      companions: 0,
      children: 0,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ];
  const lines = readGuestCsvLines(
    [
      ['Awa', 'Sow', 'awa@ex.fr'],
      ['', 'Mbaye', ''],
      ['Aminata', 'Diop', 'AMINATA@ex.fr'],
      ['Awa', 'S.', 'awa@ex.fr'],
    ],
    guessGuestCsvMapping(headers),
  );

  it('l’état de chaque ligne suit le plan du serveur ; seules les lignes valides partent', () => {
    const skip = previewGuestCsvImport(existing, lines, 'skip');
    expect(skip.states).toEqual([
      { kind: 'add' },
      { kind: 'error', errors: ['Indique le prénom de l’invité'] },
      { kind: 'duplicate', reason: 'existing', guestId: 'g1' },
      { kind: 'duplicate', reason: 'file' },
    ]);
    expect(skip.rows).toHaveLength(3);
    expect(previewGuestCsvImport(existing, lines, 'update').states[2]).toEqual({
      kind: 'update',
      guestId: 'g1',
    });
  });

  it('les lignes rejetées, avec leurs colonnes et la raison ; rien si aucune', () => {
    expect(rejectedGuestCsvLines(headers, lines)).toBe(
      'Prénom;Nom;E-mail;Erreur\r\n;Mbaye;;Indique le prénom de l’invité',
    );
    expect(rejectedGuestCsvLines(headers, [lines[0]!])).toBeNull();
  });

  it('le modèle se relit sans erreur', () => {
    const [head, ...rows] = parseCsv(eventGuestCsvTemplate()).rows;
    const read = readGuestCsvLines(rows, guessGuestCsvMapping(head!));
    expect(read.every((l) => 'row' in l)).toBe(true);
    expect(read).toHaveLength(2);
  });
});
