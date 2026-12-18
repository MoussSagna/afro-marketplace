import { describe, expect, it } from 'vitest';
import type { EventGuest, EventGuestImportRow } from '../types';
import { planEventGuestImport } from './eventGuestImport';

const existing: EventGuest[] = [
  {
    id: 'g-aminata',
    eventId: 'evt',
    firstName: 'Aminata',
    lastName: 'Diop',
    email: 'aminata.diop@gmail.com',
    phone: '06 12 34 56 78',
    group: 'Famille',
    notes: 'Sans porc',
    status: 'confirmed',
    companions: 1,
    children: 2,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'g-sekou',
    eventId: 'evt',
    firstName: 'Sékou',
    lastName: 'Camara',
    phone: '06 55 66 77 88',
    status: 'pending',
    companions: 0,
    children: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
];
const row = (fields: Partial<EventGuestImportRow> = {}): EventGuestImportRow => ({
  firstName: 'Binta',
  lastName: 'Sall',
  ...fields,
});

describe('planEventGuestImport', () => {
  it('une ligne nouvelle est ajoutée, avec les valeurs par défaut des colonnes absentes', () => {
    expect(planEventGuestImport(existing, [row({ email: 'binta@ex.fr' })], 'skip')).toEqual([
      {
        action: 'add',
        values: {
          firstName: 'Binta',
          lastName: 'Sall',
          email: 'binta@ex.fr',
          companions: 0,
          children: 0,
          status: 'pending',
        },
      },
    ]);
  });

  it('le même nom n’est pas un doublon (seuls l’e-mail et le téléphone comptent)', () => {
    const [item] = planEventGuestImport(
      existing,
      [row({ firstName: 'Aminata', lastName: 'Diop' })],
      'skip',
    );
    expect(item!.action).toBe('add');
  });

  it('doublon d’un invité (e-mail en majuscules, téléphone en +33) : ignoré par défaut', () => {
    expect(
      planEventGuestImport(
        existing,
        [row({ email: 'AMINATA.DIOP@gmail.com' }), row({ phone: '+33 6 55 66 77 88' })],
        'skip',
      ),
    ).toEqual([
      { action: 'skip', reason: 'existing', guestId: 'g-aminata' },
      { action: 'skip', reason: 'existing', guestId: 'g-sekou' },
    ]);
  });

  it('avec « update » : les colonnes remplies remplacent, les autres restent', () => {
    const [item] = planEventGuestImport(
      existing,
      [
        row({
          firstName: 'Aminata',
          lastName: 'Diop Ba',
          email: 'aminata.diop@gmail.com',
          status: 'declined',
        }),
      ],
      'update',
    );
    expect(item).toEqual({
      action: 'update',
      guestId: 'g-aminata',
      values: {
        firstName: 'Aminata',
        lastName: 'Diop Ba',
        email: 'aminata.diop@gmail.com',
        phone: '06 12 34 56 78',
        group: 'Famille',
        notes: 'Sans porc',
        companions: 1,
        children: 2,
        status: 'declined',
      },
    });
  });

  it('doublons dans le fichier : la première ligne compte, les suivantes sont ignorées', () => {
    const plan = planEventGuestImport(
      existing,
      [
        row({ email: 'binta@ex.fr' }),
        row({ firstName: 'B.', email: 'BINTA@ex.fr' }),
        row({ email: 'aminata.diop@gmail.com' }),
        row({ phone: '06 12 34 56 78' }),
      ],
      'update',
    );
    expect(plan.map((p) => (p.action === 'skip' ? `skip:${p.reason}` : p.action))).toEqual([
      'add',
      'skip:file',
      'update',
      'skip:file',
    ]);
  });

  it('e-mail d’un invité et téléphone d’un autre : conflit, ligne ignorée', () => {
    const [item] = planEventGuestImport(
      existing,
      [row({ email: 'aminata.diop@gmail.com', phone: '06 55 66 77 88' })],
      'update',
    );
    expect(item).toEqual({ action: 'skip', reason: 'conflict' });
  });

  it('mise à jour dont le téléphone gardé serait celui d’une ligne ajoutée avant : conflit', () => {
    const plan = planEventGuestImport(
      existing,
      [
        row({ phone: '06 99 99 99 99' }),
        row({ email: 'aminata.diop@gmail.com', phone: '06 99 99 99 99' }),
      ],
      'update',
    );
    expect(plan[1]).toEqual({ action: 'skip', reason: 'file' });
  });
});
