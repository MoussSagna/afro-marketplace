import { describe, expect, it } from 'vitest';
import { openGuestCsv } from './eventGuestCsvFile';

const source = (text: string, name = 'invites.csv', size = 10) => ({
  name,
  size,
  read: () => Promise.resolve(new TextEncoder().encode(text)),
});

describe('openGuestCsv', () => {
  it('lit les titres, les lignes et le séparateur', async () => {
    expect(await openGuestCsv(source('Prénom, Nom ,\nAwa,Cissé,x'))).toEqual({
      file: {
        name: 'invites.csv',
        headers: ['Prénom', 'Nom', ''],
        rows: [['Awa', 'Cissé', 'x']],
        separator: ',',
      },
    });
  });

  it('refuse un autre format, un fichier trop gros (sans le lire), vide ou trop long', async () => {
    expect(await openGuestCsv(source('a', 'liste.xlsx'))).toEqual({ error: 'notCsv' });
    const big = { ...source('a', 'a.csv', 2_000_000), read: () => Promise.reject(new Error()) };
    expect(await openGuestCsv(big)).toEqual({ error: 'tooBig' });
    expect(await openGuestCsv(source('Prénom;Nom'))).toEqual({ error: 'empty' });
    const long = `Prénom;Nom\n${'Awa;Cissé\n'.repeat(1001)}`;
    expect(await openGuestCsv(source(long))).toEqual({ error: 'tooManyLines', lines: 1001 });
  });
});
