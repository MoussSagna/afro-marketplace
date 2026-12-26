import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Stack, router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import CompteRoute from '../../../app/(tabs)/compte';
import { i18n } from '@/i18n';
import { useSessionStore } from '@/stores/session';
import { useTutorialStore } from '@/stores/tutorial';
import { demoApi, testProviders } from '@/test/demoApi';
import { TutorialSlot } from './TutorialSlot';
import { opensTutorial, skipsTutorial } from './tutorialPages';

const PROVIDER = 'user-khadija';
const Empty = () => null;

function Root() {
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <TutorialSlot />
    </SafeAreaProvider>
  );
}

const account = (db: MockDb, id = DEMO_CLIENT_ID) => db.data.users.find((u) => u.id === id)!;

/** `id: null` : sans compte. */
async function open(
  initialUrl: string,
  { id = DEMO_CLIENT_ID as string | null, isNew = true } = {},
) {
  const ctx = demoApi();
  if (id) {
    const user = account(ctx.db, id);
    user.tutorialPending = isNew;
    await act(() => useSessionStore.getState().signIn({ user: { ...user }, token: `demo:${id}` }));
  }
  await renderRouter(
    {
      _layout: Root,
      index: Empty,
      compte: CompteRoute,
      favoris: Empty,
      catalogue: Empty,
      connexion: Empty,
      'evenements/nouveau': Empty,
      'prestataires/[slug]/demande': Empty,
      'pro/index': Empty,
      'pro/inscription': Empty,
    },
    { initialUrl, wrapper: testProviders(ctx.api) },
  );
  return ctx;
}

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const title = (name: string | RegExp) => screen.getByRole('header', { name });

afterEach(async () => {
  jest.restoreAllMocks();
  await act(() => {
    useTutorialStore.setState({ replaying: false, seenOnPhone: false });
    useSessionStore.getState().signOut();
  });
  await i18n.changeLanguage('fr');
});

const swipeTo = (page: number) =>
  fireEvent(screen.getByTestId('onboarding-pages'), 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: (page - 1) * Dimensions.get('window').width } },
  });

describe('L’onboarding, sans compte', () => {
  it('au premier lancement : trois pages, puis « Commencer » laisse sur la recherche', async () => {
    await open('/', { id: null });
    expect(title('Bienvenue sur Wenzee')).toBeOnTheScreen();
    expect(screen.getByLabelText('Étape 1 sur 3')).toBeOnTheScreen();
    await press('Suivant');
    expect(title(/^Demande\sun\sdevis/)).toBeOnTheScreen();
    // Les autres pages sont cachées au lecteur d'écran.
    expect(screen.queryByRole('header', { name: 'Bienvenue sur Wenzee' })).toBeNull();
    await press('Suivant');
    expect(title('Organise tout au même endroit')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Passer' })).toBeNull();

    await press('Commencer');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    expect(screen).toHavePathname('/');
    expect(useTutorialStore.getState().seenOnPhone).toBe(true);
  });

  it('« J’ai déjà un compte » ouvre la connexion', async () => {
    await open('/', { id: null });
    await swipeTo(3);
    await press('J’ai déjà un compte');
    expect(screen).toHavePathname('/connexion');
    expect(screen.queryByTestId('tutorial')).toBeNull();
  });

  it('déjà vu sur ce téléphone : il ne revient pas', async () => {
    useTutorialStore.setState({ seenOnPhone: true });
    await open('/', { id: null });
    expect(screen.queryByTestId('tutorial')).toBeNull();
  });

  it('se glisse au doigt, dans les deux sens, et au lecteur d’écran', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    await open('/', { id: null });
    await swipeTo(2);
    expect(title(/^Demande\sun\sdevis/)).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/^Demande\sun\sdevis/));
    await swipeTo(1);
    expect(title('Bienvenue sur Wenzee')).toBeOnTheScreen();

    const action = (actionName: string) =>
      fireEvent(screen.getByLabelText(/^Étape/), 'accessibilityAction', {
        nativeEvent: { actionName },
      });
    await action('decrement');
    expect(screen.getByLabelText('Étape 1 sur 3')).toBeOnTheScreen();
    await action('increment');
    expect(screen.getByLabelText('Étape 2 sur 3')).toBeOnTheScreen();
  });

  it('en anglais', async () => {
    await i18n.changeLanguage('en');
    await open('/', { id: null });
    expect(title('Welcome to Wenzee')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Skip' })).toBeOnTheScreen();
  });
});

describe('L’onboarding, pour un compte neuf', () => {
  it('client : « Commencer » mène à l’Accueil, et c’est retenu dans le compte', async () => {
    const { db } = await open('/favoris');
    await swipeTo(3);
    expect(screen.queryByRole('button', { name: 'J’ai déjà un compte' })).toBeNull();
    await press('Commencer');
    expect(screen).toHavePathname('/');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    // Retenu dans le compte (donc sur le site aussi) et dans la session du téléphone.
    await waitFor(() => expect(account(db).tutorialPending).toBe(false));
    expect(useSessionStore.getState().user?.tutorialPending).toBe(false);
  });

  it('client qui l’a vu avant de s’inscrire : pas une deuxième fois', async () => {
    useTutorialStore.setState({ seenOnPhone: true });
    const { db } = await open('/');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    await waitFor(() => expect(account(db).tutorialPending).toBe(false));
  });

  it('prestataire : ses propres pages, même après celles du premier lancement', async () => {
    useTutorialStore.setState({ seenOnPhone: true });
    const { db } = await open('/pro', { id: PROVIDER });
    expect(title('Crée ta page en 10 minutes')).toBeOnTheScreen();
    await press('Passer');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    expect(screen).toHavePathname('/pro');
    await waitFor(() => expect(account(db, PROVIDER).tutorialPending).toBe(false));
  });

  it('prestataire : « Créer ma page » ouvre l’inscription', async () => {
    await open('/pro', { id: PROVIDER });
    await press('Suivant');
    expect(title('Réponds avec un devis')).toBeOnTheScreen();
    await press('Suivant');
    expect(screen.getByRole('button', { name: 'Plus tard' })).toBeOnTheScreen();
    await press('Créer ma page');
    expect(screen).toHavePathname('/pro/inscription');
  });

  it('fermé, il ne revient pas, même si le serveur ne répond pas', async () => {
    const { api } = await open('/');
    jest.spyOn(api, 'markTutorialSeen').mockRejectedValue(new Error('réseau'));
    await press('Passer');
    await act(() => router.navigate('/favoris'));
    expect(screen).toHavePathname('/favoris');
    expect(screen.queryByTestId('tutorial')).toBeNull();
  });

  it('attend un écran d’arrivée pour s’ouvrir', async () => {
    await open('/catalogue');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    await act(() => router.navigate('/favoris'));
    expect(screen.getByTestId('tutorial')).toBeOnTheScreen();
  });

  it('inscrit pour demander un devis : pas de tutoriel, ni maintenant ni plus tard', async () => {
    const { db } = await open('/prestataires/saveurs-de-dakar/demande');
    await waitFor(() => expect(account(db).tutorialPending).toBe(false));
    expect(useSessionStore.getState().user?.tutorialPending).toBe(false);
    expect(screen.queryByTestId('tutorial')).toBeNull();
  });

  it('un compte d’avant ne le voit pas, mais peut le revoir depuis « Mon compte »', async () => {
    await open('/compte', { isNew: false });
    expect(screen.queryByTestId('tutorial')).toBeNull();
    await press('Revoir le tutoriel');
    expect(title('Bienvenue sur Wenzee')).toBeOnTheScreen();
    await press('Suivant');
    await press('Suivant');
    // En relecture, la fin ne change pas d'écran.
    expect(screen.queryByRole('button', { name: 'Commencer' })).toBeNull();
    await press('Terminer');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    expect(screen).toHavePathname('/compte');
  });
});

describe('Où le tutoriel s’ouvre', () => {
  it.each(['/', '/evenements', '/compte', '/demandes', '/pro', '/pro/inscription'])(
    'écran d’arrivée %s : oui',
    (path) => expect(opensTutorial(path)).toBe(true),
  );

  it.each(['/evenements/nouveau', '/demande/r1', '/pro/demandes', '/connexion', '/compte-verifie'])(
    'écran %s : non, la personne est occupée',
    (path) => expect(opensTutorial(path)).toBe(false),
  );

  it('une demande de devis en cours : jamais de tutoriel', () => {
    expect(skipsTutorial('/prestataires/saveurs-de-dakar/demande')).toBe(true);
    expect(skipsTutorial('/prestataires/saveurs-de-dakar')).toBe(false);
  });
});
