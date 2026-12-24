import type { ProviderProfile } from '@afro/common';
import { DEMO_PROVIDER_ID } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Share } from 'react-native';
import ProProfileTab from '../../../../app/pro/(tabs)/profil';
import { providerPageUrl } from '@/lib/site';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { ProTabsLayout } from '../../pro/ProTabsLayout';
import { ProviderProfileScreen } from '../ProviderProfileScreen';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }));
const setClipboard = jest.mocked(Clipboard.setStringAsync);

const Empty = () => null;
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': Empty,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': ProProfileTab,
  'prestataires/[slug]/index': ProviderProfileScreen,
};

/** Ouvre « Mon profil », puis « Ma page publique ». */
async function open(prepare: (profile: ProviderProfile) => void = () => undefined) {
  const ctx = demoApi();
  const provider = ctx.db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  prepare(provider);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl: '/pro/profil', wrapper: testProviders(ctx.api) });
  await fireEvent.press(await screen.findByRole('button', { name: 'Ma page publique' }));
  expect(screen).toHavePathname(`/prestataires/${provider.slug}`);
  await screen.findByText('Aperçu · vue client');
  return provider;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const sheet = () => within(screen.getByTestId('bottom-sheet-modal'));

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  setClipboard.mockReset();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('Ma page publique (M-24, sprint T7)', () => {
  it('« Modifier ma fiche » ramène à « Mon profil »', async () => {
    await open();
    await press('Modifier ma fiche');
    expect(screen).toHavePathname('/pro/profil');
  });

  it('Partager : le panneau du bas montre le lien et le copie', async () => {
    setClipboard.mockResolvedValue(true);
    const provider = await open();
    const url = providerPageUrl(provider.slug);
    await press(/^Partager /);
    expect(sheet().getByText(url.replace('https://', ''))).toBeOnTheScreen();
    await fireEvent.press(sheet().getByRole('button', { name: 'Copier le lien' }));
    expect(setClipboard).toHaveBeenCalledWith(url);
    expect(await screen.findByRole('button', { name: 'Lien copié' })).toBeOnTheScreen();
  });

  it('copie impossible : on le dit ; « Partager avec… » ouvre le panneau du téléphone', async () => {
    setClipboard.mockRejectedValue(new Error('refusé'));
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    await open();
    await press(/^Partager /);
    await fireEvent.press(sheet().getByRole('button', { name: 'Copier le lien' }));
    expect(await screen.findByText(/^Copie impossible/)).toBeOnTheScreen();
    await fireEvent.press(sheet().getByRole('button', { name: 'Partager avec…' }));
    expect(share).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByTestId('bottom-sheet-modal')).toBeNull());
  });

  it('fiche incomplète : le conseil dit la prochaine étape et mène à « Mon profil »', async () => {
    await open((provider) => {
      provider.coverUrl = undefined;
    });
    const tip = within(screen.getByTestId('completion-tip'));
    expect(tip.getByText('Visible seulement par toi')).toBeOnTheScreen();
    expect(tip.getByText(/ajouter une photo de couverture\.$/)).toBeOnTheScreen();
    await fireEvent.press(tip.getByRole('button', { name: 'Compléter ma fiche' }));
    expect(screen).toHavePathname('/pro/profil');
  });
});
