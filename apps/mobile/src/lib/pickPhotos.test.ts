import { launchImageLibraryAsync } from 'expo-image-picker';
import { photoUrl, pickPhotos } from './pickPhotos';
import { shrinkToJpeg } from './shrinkToJpeg';

const mockApi = { usesDemoData: false };
jest.mock('./api/client', () => ({
  get usesDemoData() {
    return mockApi.usesDemoData;
  },
}));
jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock('./shrinkToJpeg', () => ({
  shrinkToJpeg: jest.fn(async () => ({
    uri: 'file:///cache/petite.jpg',
    dataUrl: 'data:image/jpeg;base64,QUJD',
  })),
}));

const photo = (width: number, height: number) => ({ uri: 'file:///photo.heic', width, height });

beforeEach(() => {
  mockApi.usesDemoData = false;
});

describe('pickPhotos', () => {
  it('plusieurs photos, dans l’ordre choisi, jamais plus que la place restante', async () => {
    const assets = [photo(1, 1), photo(2, 2), photo(3, 3)];
    jest.mocked(launchImageLibraryAsync).mockResolvedValue({ canceled: false, assets } as never);
    await expect(pickPhotos(2)).resolves.toEqual(assets.slice(0, 2));
    expect(launchImageLibraryAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        allowsMultipleSelection: true,
        orderedSelection: true,
        selectionLimit: 2,
      }),
    );
  });

  it('liste vide si on ferme la photothèque', async () => {
    jest.mocked(launchImageLibraryAsync).mockResolvedValue({ canceled: true, assets: null });
    await expect(pickPhotos(5)).resolves.toEqual([]);
  });
});

describe('photoUrl', () => {
  it('réduit le plus grand côté à 1200 px, sans agrandir une petite photo', async () => {
    await photoUrl(photo(4000, 3000));
    expect(shrinkToJpeg).toHaveBeenLastCalledWith('file:///photo.heic', { width: 1200 });
    await photoUrl(photo(3000, 4000));
    expect(shrinkToJpeg).toHaveBeenLastCalledWith('file:///photo.heic', { height: 1200 });
    await photoUrl(photo(800, 600));
    expect(shrinkToJpeg).toHaveBeenLastCalledWith('file:///photo.heic', null);
  });

  it('en ligne : la data URL à envoyer ; en démo : le fichier du téléphone', async () => {
    await expect(photoUrl(photo(800, 600))).resolves.toBe('data:image/jpeg;base64,QUJD');
    mockApi.usesDemoData = true;
    await expect(photoUrl(photo(800, 600))).resolves.toBe('file:///cache/petite.jpg');
  });
});
