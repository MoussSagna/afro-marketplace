import { DEMO_CLIENT_ID, DEMO_PROVIDER_ID } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import AccountTab from '../../../app/(tabs)/compte';
import EventsTab from '../../../app/(tabs)/evenements';
import FavoritesTab from '../../../app/(tabs)/favoris';
import MessagesTab from '../../../app/(tabs)/messages';
import ProMessagesTab from '../../../app/pro/(tabs)/messages';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useThemeStore } from '@/theme/themeStore';
import { ClientTabsLayout } from './ClientTabsLayout';
import { useTabBarStore } from './tabBarStore';

const Empty = () => null;
const routes = {
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': Empty,
  '(tabs)/favoris': FavoritesTab,
  '(tabs)/evenements': EventsTab,
  '(tabs)/messages': MessagesTab,
  '(tabs)/compte': AccountTab,
  'evenements/nouveau': Empty,
  'pro/messages': ProMessagesTab,
};

async function open(initialUrl: string, userId = DEMO_CLIENT_ID) {
  const { api, db } = demoApi();
  const user = db.data.users.find((u) => u.id === userId)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  const favorites = (await api.searchProviders({ sort: 'rating' })).items.slice(0, 2);
  await act(() => useFavoritesStore.setState({ ids: favorites.map((p) => p.id) }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(api) });
}

const bar = () => screen.findByTestId('tab-root-header', { includeHiddenElements: true });

/** Mesure le grand titre, défile, puis re-rend la barre (le faux Reanimated ne prévient pas d'un changement). */
async function scrollPast(listId: string, title: string) {
  const list = await screen.findByTestId(listId);
  // L'événement « layout » ne remonte pas : on le donne au bloc du titre, celui qui se mesure.
  let block = within(list).getByRole('header', { name: title }).parent;
  while (block && !block.props.onLayout) block = block.parent;
  await fireEvent(block!, 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 50 } },
  });
  await fireEvent.scroll(list, { nativeEvent: { contentOffset: { y: 400 } } });
  await act(() => useThemeStore.setState({ preference: 'dark' }));
  const shown = await bar();
  await waitFor(() => expect(shown).toHaveProp('pointerEvents', 'box-none'));
}

afterEach(() => {
  useThemeStore.setState({ preference: 'system' });
  useFavoritesStore.getState().clear();
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Barre du haut des onglets, au défilement', () => {
  it.each([
    ['/favoris', 'favorites-list', 'Favoris'],
    ['/evenements', 'events-list', 'Mes événements'],
    ['/messages', 'conversations-list', 'Messages'],
    ['/compte', 'account-screen', 'Mon compte'],
  ])(
    '%s : le grand titre défile avec la page, puis la barre prend le relais',
    async (url, id, title) => {
      await open(url);
      expect(await bar()).toHaveProp('pointerEvents', 'none');
      await scrollPast(id, title);
      expect(await bar()).toHaveStyle({ opacity: 1 });
      expect(within(await bar()).getByText(title, { includeHiddenElements: true })).toBeTruthy();
    },
  );

  it('Événements : le « + » de la barre crée un événement', async () => {
    await open('/evenements');
    await scrollPast('events-list', 'Mes événements');
    await fireEvent.press(within(await bar()).getByRole('button', { name: 'Créer mon événement' }));
    expect(screen).toHavePathname('/evenements/nouveau');
  });

  it('Messages : pas de barre en mode sélection, qui a son propre en-tête', async () => {
    await open('/messages');
    await scrollPast('conversations-list', 'Messages');
    await fireEvent(screen.getAllByRole('button', { name: / non lus?, / })[0]!, 'longPress');
    expect(await screen.findByRole('button', { name: 'Annuler' })).toBeOnTheScreen();
    expect(await bar()).toHaveStyle({ opacity: 0 });
  });

  it('Messages du prestataire : la recherche reste en haut, sans barre', async () => {
    await open('/pro/messages', DEMO_PROVIDER_ID);
    expect(await screen.findByTestId('conversations-list')).toBeOnTheScreen();
    expect(screen.queryByTestId('tab-root-header', { includeHiddenElements: true })).toBeNull();
  });
});
