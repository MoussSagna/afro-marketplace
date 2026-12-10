import { act, fireEvent } from '@testing-library/react-native';
import FavoritesTab from '../../../app/(tabs)/favoris';
import { router, Tabs } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { demoApi, testProviders } from '@/test/demoApi';
import { ComingSoonScreen } from '../coming-soon/ComingSoonScreen';
import { ClientTabsLayout } from './ClientTabsLayout';
import { GlassTabBar } from './GlassTabBar';
import { useTabBarStore } from './tabBarStore';
import { useAuthFlowStore } from '@/features/auth/authFlowStore';
import { useSessionStore } from '@/stores/session';

const soon = (title: string) =>
  function Screen() {
    return <ComingSoonScreen title={title} lot="—" description={title} />;
  };

const routes = {
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': soon('Recherche'),
  '(tabs)/favoris': soon('Favoris'),
  '(tabs)/evenements': soon('Événements'),
  '(tabs)/messages': soon('Messages'),
  '(tabs)/compte': soon('Compte'),
};

/** Le libellé sous l'icône : caché aux lecteurs d'écran, on le cherche donc avec les éléments cachés. */
const label = (routeName: string) =>
  screen.getByTestId(`tab-label-${routeName}`, { includeHiddenElements: true });

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  jest.useRealTimers(); // renderRouter laisse les faux minuteurs actifs
});

describe('Libellés et icônes de la barre d’onglets', () => {
  it('garde l’ordre des onglets, chacun avec son nom sous l’icône', async () => {
    await renderRouter(routes, { initialUrl: '/', wrapper: testProviders(demoApi().api) });
    // Personne n'est connecté : le dernier onglet s'appelle « Connexion ».
    const names = screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel);
    expect(names).toEqual(['Recherche', 'Favoris', 'Événements', 'Messages', 'Connexion']);

    for (const [route, text] of [
      ['index', 'Recherche'],
      ['favoris', 'Favoris'],
      ['evenements', 'Événements'],
      ['messages', 'Messages'],
      ['compte', 'Connexion'],
    ] as const) {
      expect(label(route)).toHaveTextContent(text);
      expect(label(route)).toHaveStyle({ opacity: 1 });
    }
  });

  it('onglet actif : pas de cercle, nom en gras et en couleur ; les autres plus grisés', async () => {
    await renderRouter(routes, { initialUrl: '/', wrapper: testProviders(demoApi().api) });
    // Plus de pastille derrière l'onglet actif.
    expect(screen.getByRole('tab', { name: 'Recherche' })).not.toHaveStyle({
      backgroundColor: expect.anything(),
    });
    expect(label('index')).toHaveStyle({ fontFamily: 'Nunito_700Bold', color: '#7A1F0E' });
    // Le halo du verre clair autour des noms (lisibles au-dessus d'une photo ou d'un texte sombre).
    expect(label('index')).toHaveStyle({
      textShadowColor: 'rgba(255, 255, 255, 0.9)',
      textShadowRadius: 2,
    });
    for (const route of ['favoris', 'evenements', 'messages', 'compte']) {
      expect(label(route)).toHaveStyle({ fontFamily: 'Nunito_500Medium', color: '#615249' });
    }
  });

  it('Favoris : l’écran des favoris (vide ici) ; l’onglet Événements s’ouvre', async () => {
    await renderRouter(
      { ...routes, '(tabs)/favoris': FavoritesTab },
      { initialUrl: '/favoris', wrapper: testProviders(demoApi().api) },
    );
    expect(screen.getByRole('header', { name: 'Favoris' })).toBeOnTheScreen();
    expect(screen.getByText('Pas encore de coup de cœur')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Favoris' })).toBeSelected();

    await fireEvent.press(screen.getByRole('tab', { name: 'Événements' }));
    expect(await screen.findByRole('header', { name: 'Événements' })).toBeOnTheScreen();
    expect(screen).toHavePathname('/evenements');
  });

  it('masque les libellés quand la barre se rétracte, et les remontre quand elle revient', async () => {
    await renderRouter(routes, { initialUrl: '/', wrapper: testProviders(demoApi().api) });
    await act(() => useTabBarStore.getState().collapse());
    await act(() => jest.advanceTimersByTime(500)); // la durée de l'animation existante (450 ms)
    expect(label('index')).toHaveStyle({ opacity: 0 });
    // L'onglet garde son nom pour les lecteurs d'écran, même libellé masqué.
    expect(screen.getByRole('tab', { name: 'Recherche', hidden: true } as never)).toHaveProp(
      'accessibilityLabel',
      'Recherche',
    );

    await act(() => useTabBarStore.getState().expand());
    await act(() => jest.advanceTimersByTime(500));
    expect(label('index')).toHaveStyle({ opacity: 1 });
    expect(screen.getByRole('tab', { name: 'Recherche' })).toBeOnTheScreen();
  });

  it('montre le symbole Wenzee pour un onglet « evenements » (prêt pour l’écran à venir)', async () => {
    // L'onglet Événements n'existe pas encore : une petite barre de test le déclare, avec la vraie
    // GlassTabBar et sa vraie table d'icônes.
    function EventsTabsLayout() {
      return (
        <Tabs tabBar={(props) => <GlassTabBar {...props} />} screenOptions={{ headerShown: false }}>
          <Tabs.Screen name="index" options={{ title: 'Recherche' }} />
          <Tabs.Screen name="evenements" options={{ title: 'Événements' }} />
        </Tabs>
      );
    }
    await renderRouter(
      {
        '(tabs)/_layout': EventsTabsLayout,
        '(tabs)/index': soon('Recherche'),
        '(tabs)/evenements': soon('Événements'),
      },
      { initialUrl: '/', wrapper: testProviders(demoApi().api) },
    );
    expect(screen.getByRole('tab', { name: 'Événements' })).toBeOnTheScreen();
    expect(label('evenements')).toHaveTextContent('Événements');
    const icon = screen.getByTestId('tab-icon-evenements', { includeHiddenElements: true });
    // Un calendrier classique (Lucide), comme les autres onglets : plus le symbole Wenzee.
    expect(icon.props.className).toContain('lucide-calendar-days');
  });

  it('dernier onglet : « Connexion » déconnecté (ouvre la connexion), « Profil » une fois connecté', async () => {
    const db = demoApi();
    await renderRouter(
      { ...routes, bienvenue: soon('Bienvenue') },
      { initialUrl: '/', wrapper: testProviders(db.api) },
    );
    expect(label('compte')).toHaveTextContent('Connexion');

    await fireEvent.press(screen.getByRole('tab', { name: 'Connexion' }));
    expect(screen).toHavePathname('/bienvenue');
    expect(useAuthFlowStore.getState().redirectTo).toBe('/compte');

    const user = db.db.data.users.find((u) => u.accountType === 'client' && !u.isAdmin)!;
    await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
    await act(() => useAuthFlowStore.getState().startAuth(null));
    await act(() => router.back());
    // Connecté : le libellé change tout de suite, sans relancer l'app.
    expect(label('compte')).toHaveTextContent('Profil');
    expect(screen.getByRole('tab', { name: 'Profil' })).toBeOnTheScreen();
    await act(() => useSessionStore.getState().signOut());
  });
});
