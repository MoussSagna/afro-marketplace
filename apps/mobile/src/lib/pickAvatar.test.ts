import { launchImageLibraryAsync } from 'expo-image-picker';
import { AVATAR_SIZE, pickAvatar } from './pickAvatar';

const mockResize = jest.fn();
const mockSaveAsync = jest.fn();

jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: {
    manipulate: () => {
      const context = {
        resize: (size: unknown) => {
          mockResize(size);
          return context;
        },
        renderAsync: async () => ({ saveAsync: mockSaveAsync }),
      };
      return context;
    },
  },
}));

const picked = (uri: string) =>
  jest.mocked(launchImageLibraryAsync).mockResolvedValue({
    canceled: false,
    assets: [{ uri, width: 3000, height: 3000 }],
  } as never);

describe('pickAvatar', () => {
  it('renvoie null si on ferme la photothèque', async () => {
    jest.mocked(launchImageLibraryAsync).mockResolvedValue({ canceled: true, assets: null });
    await expect(pickAvatar()).resolves.toBeNull();
  });

  it('recadre en carré, réduit à 400 px et renvoie une data URL JPEG', async () => {
    picked('file:///photo.heic');
    mockSaveAsync.mockResolvedValue({
      uri: 'file:///small.jpg',
      width: 400,
      height: 400,
      base64: 'QUJD',
    });
    await expect(pickAvatar()).resolves.toBe('data:image/jpeg;base64,QUJD');
    expect(launchImageLibraryAsync).toHaveBeenCalledWith(
      expect.objectContaining({ mediaTypes: 'images', allowsEditing: true, aspect: [1, 1] }),
    );
    expect(mockResize).toHaveBeenCalledWith({ width: AVATAR_SIZE });
    expect(mockSaveAsync).toHaveBeenCalledWith(
      expect.objectContaining({ base64: true, format: 'jpeg' }),
    );
  });

  it('échoue si l’image réduite n’a pas de contenu', async () => {
    picked('file:///photo.jpg');
    mockSaveAsync.mockResolvedValue({ uri: 'file:///small.jpg', width: 400, height: 400 });
    await expect(pickAvatar()).rejects.toThrow('Image illisible');
  });
});
