import {
  conversationTime,
  dayTitle,
  messageTime,
  monthGrid,
  monthRange,
  monthYear,
  shortDate,
  shortDateWithYear,
  shortWeekday,
} from './dates';

describe('dates des calendriers', () => {
  it('donne le premier et le dernier jour d’un mois', () => {
    expect(monthRange(2026, 11)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(monthRange(2028, 1)).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });

  it('commence la grille du mois un lundi', () => {
    // Le 1er décembre 2026 est un mardi : une case vide avant.
    expect(monthGrid(2026, 11).slice(0, 2)).toEqual([null, 1]);
  });

  it('écrit le jour de la semaine en court, avec une majuscule', () => {
    expect(shortWeekday('2026-12-23', 'fr-FR')).toBe('Mer.');
    expect(shortWeekday('2026-12-23', 'en-GB')).toBe('Wed');
  });

  it('écrit le jour choisi dans l’agenda, avec une majuscule', () => {
    expect(dayTitle('2026-12-27', 'fr-FR')).toBe('Dimanche 27 décembre');
    expect(dayTitle('2026-12-27', 'en-GB')).toMatch(/^Sunday,? 27 December$/);
  });

  it('écrit le mois d’un avis', () => {
    expect(monthYear('2026-03-14T10:00:00Z', 'fr-FR')).toBe('mars 2026');
    expect(monthYear('2026-03-14T10:00:00Z', 'en-GB')).toBe('March 2026');
  });

  it('écrit l’heure d’un message : l’heure aujourd’hui, la date sinon', () => {
    const now = new Date(2026, 10, 25, 18, 0);
    const today = new Date(2026, 10, 25, 14, 5).toISOString();
    const before = new Date(2026, 11 - 9, 3, 9, 0).toISOString(); // 3 mars
    expect(messageTime(today, 'fr-FR', now)).toBe('14:05');
    expect(messageTime(before, 'fr-FR', now)).toBe('3 mars');
    expect(shortDate('2026-12-06', 'fr-FR')).toBe('6 déc.');
    expect(shortDate('2026-12-06', 'en-GB')).toBe('6 Dec');
    expect(shortDateWithYear('2026-12-06', 'fr-FR')).toBe('6 déc. 2026');
  });

  it('écrit la date d’une conversation : l’heure, « Hier », puis la date', () => {
    const now = new Date(2026, 10, 28, 9, 0);
    const today = new Date(2026, 10, 28, 8, 12).toISOString();
    const yesterday = new Date(2026, 10, 27, 23, 50).toISOString();
    const older = new Date(2026, 10, 26, 10, 0).toISOString();
    expect(conversationTime(today, 'fr-FR', 'Hier', now)).toBe('08:12');
    expect(conversationTime(yesterday, 'fr-FR', 'Hier', now)).toBe('Hier');
    expect(conversationTime(older, 'fr-FR', 'Hier', now)).toBe('26 nov.');
    // Le 1er du mois : la veille est le dernier jour du mois précédent.
    const first = new Date(2026, 11, 1, 9, 0);
    expect(
      conversationTime(new Date(2026, 10, 30, 20, 0).toISOString(), 'en-GB', 'Yesterday', first),
    ).toBe('Yesterday');
  });
});
