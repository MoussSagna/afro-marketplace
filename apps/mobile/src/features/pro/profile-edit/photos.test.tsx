import { MAX_GALLERY_PHOTOS } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import ProLayout from '../../../../app/pro/_layout';
import ProPhotosRoute from '../../../../app/pro/photos';
import ProProfileTab from '../../../../app/pro/(tabs)/profil';
import { photoUrl, pickPhotos } from '@/lib/pickPhotos';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { ProTabsLayout } from '../ProTabsLayout';

jest.mock('@/lib/pickPhotos', () => ({ pickPhotos: jest.fn(), photoUrl: jest.fn() }));

const Empty = () => null;
const routes = {
  'pro/_layout': ProLayout,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': Empty,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': ProProfileTab,
  'pro/photos': ProPhotosRoute,
};

const providerOf = (db: MockDb) => db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
const photosOf = (db: MockDb) => db.data.media.filter((m) => m.providerId === providerOf(db).id);
const picked = (name: string) => ({ uri: `file:///${name}.jpg`, width: 3000, height: 2000 });
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

/** Ouvre « Mon profil » puis « Photos », avec `count` photos dans la galerie. */
async function openPhotos(count: number) {
  const ctx = demoApi();
  const provider = providerOf(ctx.db);
  const model = photosOf(ctx.db)[0]!;
  ctx.db.update((data) => {
    data.media = data.media.filter((m) => m.providerId !== provider.id);
    for (let i = 1; i <= count; i++) {
      data.media.push({ ...model, id: `p${i}`, url: `https://photos.example/${i}.jpg`, order: i });
    }
    provider.coverUrl = count > 0 ? 'https://photos.example/1.jpg' : undefined;
  });
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl: '/pro/profil', wrapper: testProviders(ctx.api) });
  await fireEvent.press(await screen.findByRole('button', { name: `Photos, ${count}` }));
  expect(screen).toHavePathname('/pro/photos');
  return ctx;
}

beforeEach(() => {
  jest.mocked(pickPhotos).mockReset();
  jest.mocked(photoUrl).mockReset();
  jest.mocked(photoUrl).mockImplementation(async (photo) => photo.uri);
});
afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Photos du profil prestataire', () => {
  it('sans photo : en ajoute deux d’un coup, dans l’ordre ; la première devient la couverture', async () => {
    jest.mocked(pickPhotos).mockResolvedValue([picked('a'), picked('b')]);
    const { db } = await openPhotos(0);
    expect(await screen.findByText('Pas encore de photo')).toBeOnTheScreen();
    expect(screen.getByText('Encore 3 photos pour atteindre le minimum de 3.')).toBeOnTheScreen();

    await press('Ajouter des photos');
    expect(await screen.findByLabelText('Photo 1, couverture')).toBeOnTheScreen();
    expect(await screen.findByLabelText('Photo 2')).toBeOnTheScreen();
    expect(pickPhotos).toHaveBeenCalledWith(MAX_GALLERY_PHOTOS);
    expect(photosOf(db).map((m) => m.url)).toEqual(['file:///a.jpg', 'file:///b.jpg']);
    expect(
      await screen.findByText('Encore 1 photo pour atteindre le minimum de 3.'),
    ).toBeOnTheScreen();
  });

  it('demande confirmation avant de supprimer ; la couverture passe à la photo suivante', async () => {
    const { db } = await openPhotos(4);
    expect(await screen.findByText('4 / 20 photos')).toBeOnTheScreen();

    await press('Supprimer la photo 1');
    expect(screen.getByText('Supprimer cette photo ?')).toBeOnTheScreen();
    expect(photosOf(db)).toHaveLength(4);
    await press('Supprimer');
    await waitFor(() => expect(photosOf(db).map((m) => m.id)).toEqual(['p2', 'p3', 'p4']));
    expect(await screen.findByText('3 / 20 photos')).toBeOnTheScreen();
    expect(screen.queryByText('Supprimer cette photo ?')).toBeNull();
    expect(providerOf(db).coverUrl).toBe('https://photos.example/2.jpg');
  });

  it('ne propose que la place restante, et plus rien quand la galerie est pleine', async () => {
    jest.mocked(pickPhotos).mockResolvedValue([picked('a')]);
    await openPhotos(19);
    await screen.findByText('19 / 20 photos');
    await press('Ajouter des photos');
    expect(await screen.findByText(/^Ta galerie est pleine/)).toBeOnTheScreen();
    expect(pickPhotos).toHaveBeenCalledWith(1);
    expect(screen.queryByRole('button', { name: 'Ajouter des photos' })).toBeNull();
  });

  it('une photo illisible : le dit et garde celles déjà envoyées', async () => {
    jest.mocked(pickPhotos).mockResolvedValue([picked('a'), picked('b')]);
    jest
      .mocked(photoUrl)
      .mockResolvedValueOnce('file:///a.jpg')
      .mockRejectedValueOnce(new Error('Image illisible'));
    const { db } = await openPhotos(3);
    await screen.findByText('3 / 20 photos');
    await press('Ajouter des photos');
    expect(
      await screen.findByText('Impossible de lire cette image. Essaie avec une autre.'),
    ).toBeOnTheScreen();
    expect(photosOf(db)).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Ajouter des photos' })).toBeEnabled();
  });

  it('photothèque fermée sans choisir : rien ne change', async () => {
    jest.mocked(pickPhotos).mockResolvedValue([]);
    const { db } = await openPhotos(3);
    await screen.findByText('3 / 20 photos');
    await press('Ajouter des photos');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(photosOf(db)).toHaveLength(3);
  });
});
