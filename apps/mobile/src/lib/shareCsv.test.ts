import { shareCsv } from './shareCsv';

const mockShare = jest.fn(() => Promise.resolve());
const mockAvailable = jest.fn(() => Promise.resolve(true));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: () => mockAvailable(),
  shareAsync: (...args: unknown[]) => (mockShare as jest.Mock)(...args),
}));

/** Un faux téléphone : les fichiers écrits, par adresse. */
const mockFiles = new Map<string, string>();
jest.mock('expo-file-system', () => {
  class Entry {
    uri: string;
    constructor(parent: string | { uri: string }, name: string) {
      this.uri = `${typeof parent === 'string' ? parent : parent.uri}/${name}`;
    }
    get exists() {
      return [...mockFiles.keys()].some((uri) => uri.startsWith(this.uri));
    }
    create() {}
    delete() {
      for (const uri of [...mockFiles.keys()]) if (uri.startsWith(this.uri)) mockFiles.delete(uri);
    }
    write(content: string) {
      mockFiles.set(this.uri, content);
    }
  }
  return { Directory: Entry, File: Entry, Paths: { cache: 'file:///cache' } };
});

describe('shareCsv', () => {
  it('écrit le fichier (lisible par Excel) et ouvre le partage ; l’export précédent est effacé', async () => {
    await shareCsv('a.csv', 'Prénom;Nom');
    await shareCsv('b.csv', 'Prénom;Nom');
    expect([...mockFiles]).toEqual([['file:///cache/exports/b.csv', '\uFEFFPrénom;Nom']]);
    expect(mockShare).toHaveBeenLastCalledWith(
      'file:///cache/exports/b.csv',
      expect.objectContaining({ mimeType: 'text/csv' }),
    );
  });

  it('partage indisponible sur l’appareil : rejette sans rien écrire', async () => {
    mockFiles.clear();
    mockAvailable.mockResolvedValueOnce(false);
    await expect(shareCsv('a.csv', 'x')).rejects.toThrow();
    expect(mockFiles.size).toBe(0);
  });
});
