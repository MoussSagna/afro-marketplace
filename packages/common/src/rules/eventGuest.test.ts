import { describe, expect, it } from 'vitest';
import { eventGuestInputSchema, setEventGuestsStatusInputSchema } from '../schemas';
import type { EventGuest } from '../types';
import {
  findGuestDuplicates,
  guestPartySize,
  normalizeGuestEmail,
  normalizeGuestName,
  normalizeGuestPhone,
  summarizeEventGuests,
} from './eventGuest';

const guest = (over: Partial<EventGuest>): EventGuest => ({
  id: 'g1',
  eventId: 'evt-1',
  firstName: 'Aminata',
  lastName: 'Diop',
  status: 'pending',
  companions: 0,
  children: 0,
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
  ...over,
});

describe('summarizeEventGuests', () => {
  it('liste vide : tout à zéro', () => {
    expect(summarizeEventGuests([])).toEqual({
      guests: { total: 0, pending: 0, confirmed: 0, declined: 0 },
      people: { total: 0, pending: 0, confirmed: 0, declined: 0 },
      expected: 0,
      expectedChildren: 0,
    });
  });

  it('distingue invités enregistrés, personnes et personnes attendues (confirmés seulement)', () => {
    const summary = summarizeEventGuests([
      guest({ status: 'confirmed', companions: 1, children: 2 }), // 4 personnes
      guest({ status: 'confirmed' }), // 1
      guest({ status: 'pending', companions: 1 }), // 2
      guest({ status: 'declined', companions: 1, children: 1 }), // 3
    ]);
    expect(summary.guests).toEqual({ total: 4, pending: 1, confirmed: 2, declined: 1 });
    expect(summary.people).toEqual({ total: 10, pending: 2, confirmed: 5, declined: 3 });
    expect(summary.expected).toBe(5);
    expect(summary.expectedChildren).toBe(2);
  });

  it('un invité compte pour lui, ses accompagnants et ses enfants', () => {
    expect(guestPartySize({ companions: 2, children: 3 })).toBe(6);
  });
});

describe('normalisation des doublons', () => {
  it.each([
    ['06 12 34 56 78', '0612345678'],
    ['06.12.34.56.78', '0612345678'],
    ['+33 6 12 34 56 78', '0612345678'],
    ['0033612345678', '0612345678'],
    ['+221 77 123 45 67', '221771234567'],
  ])('téléphone « %s » → %s', (phone, key) => {
    expect(normalizeGuestPhone(phone)).toBe(key);
  });

  it('e-mail sans espaces ni majuscules, nom sans accents ni tirets', () => {
    expect(normalizeGuestEmail('  Aminata.Diop@GMAIL.com ')).toBe('aminata.diop@gmail.com');
    expect(normalizeGuestName('Jean-Marc  Lubin')).toBe(normalizeGuestName('jean marc lubin'));
    expect(normalizeGuestName('Kévin')).toBe('kevin');
  });
});

describe('findGuestDuplicates', () => {
  const list = [
    guest({ id: 'a', email: 'aminata.diop@gmail.com', phone: '06 12 34 56 78' }),
    guest({ id: 'b', firstName: 'Moussa', lastName: 'Ndiaye' }),
  ];

  it('trouve le même e-mail, le même téléphone et le même nom', () => {
    const found = findGuestDuplicates(list, {
      firstName: 'Moussa',
      lastName: 'NDIAYE',
      email: 'AMINATA.DIOP@gmail.com',
      phone: '+33612345678',
    });
    expect(found.email?.id).toBe('a');
    expect(found.phone?.id).toBe('a');
    expect(found.sameName?.id).toBe('b');
  });

  it('un invité n’est pas son propre doublon (modification)', () => {
    expect(
      findGuestDuplicates(
        list,
        { firstName: 'Aminata', lastName: 'Diop', email: 'aminata.diop@gmail.com' },
        'a',
      ),
    ).toEqual({ email: undefined, phone: undefined, sameName: undefined });
  });

  it('sans coordonnées : seul le nom est comparé', () => {
    const found = findGuestDuplicates(list, { firstName: 'Awa', lastName: 'Sow' });
    expect(found).toEqual({ email: undefined, phone: undefined, sameName: undefined });
  });
});

describe('eventGuestInputSchema', () => {
  it('valeurs par défaut et champs vides retirés', () => {
    expect(
      eventGuestInputSchema.parse({ firstName: ' Awa ', lastName: 'Sow', email: ' ', notes: '' }),
    ).toEqual({ firstName: 'Awa', lastName: 'Sow', companions: 0, children: 0, status: 'pending' });
  });

  it.each(['06 12 34 56 78', '+33 6 12 34 56 78', '+221 77 123 45 67', '0612345678'])(
    'accepte le téléphone « %s »',
    (phone) => {
      expect(
        eventGuestInputSchema.safeParse({ firstName: 'A', lastName: 'B', phone }).success,
      ).toBe(true);
    },
  );

  it.each([
    [{ firstName: '', lastName: 'B' }, 'Indique le prénom de l’invité'],
    [{ firstName: 'A', lastName: ' ' }, 'Indique le nom de l’invité'],
    [{ firstName: 'A', lastName: 'B', email: 'a@' }, 'Cette adresse e-mail n’est pas valide'],
    [{ firstName: 'A', lastName: 'B', phone: '06 12' }, 'Ce numéro de téléphone n’est pas valide'],
    [{ firstName: 'A', lastName: 'B', phone: 'abc' }, 'Ce numéro de téléphone n’est pas valide'],
    [{ firstName: 'A', lastName: 'B', children: -1 }, 'Entre 0 et 20'],
    [{ firstName: 'A', lastName: 'B', companions: 1.5 }, 'Entre 0 et 20'],
  ])('refuse %j', (input, message) => {
    const parsed = eventGuestInputSchema.safeParse(input);
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0]?.message).toBe(message);
  });

  it('actions groupées : au moins un invité, sans doublon', () => {
    expect(
      setEventGuestsStatusInputSchema.safeParse({ guestIds: [], status: 'confirmed' }).success,
    ).toBe(false);
    expect(
      setEventGuestsStatusInputSchema.parse({ guestIds: ['a', 'a', 'b'], status: 'confirmed' })
        .guestIds,
    ).toEqual(['a', 'b']);
  });
});
