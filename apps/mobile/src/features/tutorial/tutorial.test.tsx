import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react-native';
import { Stack, router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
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

async function open(initialUrl: string, { id = DEMO_CLIENT_ID, isNew = true } = {}) {
  const ctx = demoApi();
  account(ctx.db, id).tutorialPending = isNew;
  await act(() =>
    useSessionStore.getState().signIn({ user: { ...account(ctx.db, id) }, token: `demo:${id}` }),
  );
  await renderRouter(
    {
      _layout: Root,
      index: Empty,
      compte: CompteRoute,
      favoris: Empty,
      catalogue: Empty,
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
    useTutorialStore.setState({ replaying: false });
    useSessionStore.getState().signOut();
  });
  await i18n.changeLanguage('fr');
});

describe('Le tutoriel de bienvenue', () => {
  it('client : trois fenêtres, puis « Créer mon événement »', async () => {
    const { db } = await open('/');
    expect(title('Trouve le bon prestataire')).toBeOnTheScreen();
    expect(screen.getByText('Bienvenue Aïssatou')).toBeOnTheScreen();
    expect(screen.getByLabelText('Étape 1 sur 3')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Retour' })).toBeNull();

    await press('Suivant');
    expect(title(/^Demande\sun\sdevis/)).toBeOnTheScreen();
    await press('Retour');
    expect(title('Trouve le bon prestataire')).toBeOnTheScreen();
    await press('Suivant');
    await press('Suivant');
    expect(title('Organise tout au même endroit')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Passer' })).toBeNull();

    await press('Créer mon événement');
    expect(screen).toHavePathname('/evenements/nouveau');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    // Retenu dans le compte (donc sur le site aussi) et dans la session du téléphone.
    await waitFor(() => expect(account(db).tutorialPending).toBe(false));
    expect(useSessionStore.getState().user?.tutorialPending).toBe(false);
  });

  it('prestataire : ses propres fenêtres ; « Passer » le laisse où il est', async () => {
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
    const tutorial = within(screen.getByTestId('tutorial'));
    expect(tutorial.getByText('Pour commencer')).toBeOnTheScreen();
    await press('Suivant');
    await press('Suivant');
    // En relecture, la fin ne change pas d'écran.
    expect(screen.queryByRole('button', { name: 'Créer mon événement' })).toBeNull();
    await press('Terminer');
    expect(screen.queryByTestId('tutorial')).toBeNull();
    expect(screen).toHavePathname('/compte');
  });

  it('en anglais', async () => {
    await i18n.changeLanguage('en');
    await open('/');
    expect(title('Find the right provider')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Skip' })).toBeOnTheScreen();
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
