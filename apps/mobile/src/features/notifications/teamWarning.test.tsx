import { DEMO_CLIENT_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { AppState, BackHandler, type AppStateStatus } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { i18n } from '@/i18n';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { TeamWarning } from './TeamWarning';

const TITLE = 'Un message de l’équipe Wenzee';
const Empty = () => null;

function Root() {
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <TeamWarning />
    </SafeAreaProvider>
  );
}

function warn(db: MockDb, message: string, createdAt = '2026-11-22T10:00:00.000Z') {
  db.data.userWarnings.push({
    id: `warn-${db.data.userWarnings.length + 1}`,
    userId: DEMO_CLIENT_ID,
    message,
    createdAt,
  });
}

async function open(prepare: (db: MockDb) => void, userId: string | null = DEMO_CLIENT_ID) {
  const ctx = demoApi();
  prepare(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === userId);
  if (user) await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  const list = jest.spyOn(ctx.api, 'listMyWarnings');
  await renderRouter(
    { _layout: Root, index: Empty },
    { initialUrl: '/', wrapper: testProviders(ctx.api) },
  );
  return { ...ctx, list };
}

const understood = () => fireEvent.press(screen.getByRole('button', { name: 'J’ai compris' }));

afterEach(async () => {
  jest.restoreAllMocks();
  await act(() => useSessionStore.getState().signOut());
});

describe('Avertissement de l’équipe', () => {
  it('s’affiche, sans moyen de le fermer, jusqu’à « J’ai compris »', async () => {
    const back = jest.spyOn(BackHandler, 'addEventListener');
    const { db } = await open((d) => warn(d, 'Merci de ne parler que de la prestation reçue.'));
    expect(await screen.findByRole('header', { name: TITLE })).toBeOnTheScreen();
    expect(screen.getByText('Merci de ne parler que de la prestation reçue.')).toBeOnTheScreen();

    // Ni croix, ni glissement, ni fond, ni bouton « retour » d'Android.
    expect(screen.queryByRole('button', { name: 'Fermer' })).toBeNull();
    expect(screen.getByTestId('bottom-sheet-modal').props.enablePanDownToClose).toBe(false);
    expect(screen.getByTestId('bottom-sheet-backdrop').props.pressBehavior).toBe('none');
    const onBack = back.mock.calls.at(-1)![1] as () => boolean;
    await act(() => {
      expect(onBack()).toBe(true);
    });
    expect(screen.getByRole('header', { name: TITLE })).toBeOnTheScreen();

    await understood();
    await waitFor(() => expect(screen.queryByRole('header', { name: TITLE })).toBeNull());
    expect(db.data.userWarnings[0]!.acknowledgedAt).toBeDefined();
  });

  it('plusieurs : l’un après l’autre, le plus ancien d’abord', async () => {
    await open((db) => {
      warn(db, 'Deuxième message.', '2026-11-22T10:00:00.000Z');
      warn(db, 'Premier message.', '2026-11-21T10:00:00.000Z');
    });
    expect(await screen.findByText('Premier message.')).toBeOnTheScreen();
    expect(screen.queryByText('Deuxième message.')).toBeNull();
    await understood();
    expect(await screen.findByText('Deuxième message.')).toBeOnTheScreen();
    await understood();
    await waitFor(() => expect(screen.queryByRole('header', { name: TITLE })).toBeNull());
  });

  it('réponse pas enregistrée : le dit et reste affiché', async () => {
    const { api } = await open((db) => warn(db, 'À lire.'));
    await screen.findByText('À lire.');
    jest.spyOn(api, 'acknowledgeWarning').mockRejectedValueOnce(new Error('réseau'));
    await understood();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible d’enregistrer ta réponse. Réessaie.',
    );
    expect(screen.getByText('À lire.')).toBeOnTheScreen();
  });

  it('arrivé pendant que l’app dormait : s’affiche à son retour à l’écran', async () => {
    const listen = jest.spyOn(AppState, 'addEventListener');
    const { db, list } = await open(() => {});
    await waitFor(() => expect(list).toHaveBeenCalled());
    warn(db, 'Reçu entre-temps.');
    await act(() => {
      for (const [, handler] of listen.mock.calls)
        (handler as (s: AppStateStatus) => void)('active');
    });
    expect(await screen.findByText('Reçu entre-temps.')).toBeOnTheScreen();
  });

  it('en anglais', async () => {
    await i18n.changeLanguage('en');
    await open((db) => warn(db, 'À lire.'));
    expect(
      await screen.findByRole('header', { name: 'A message from the Wenzee team' }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'I understand' })).toBeOnTheScreen();
  });

  it('rien pour les autres comptes ; un visiteur et un admin ne demandent rien', async () => {
    const other = await open((db) => warn(db, 'Pour Aïssatou.'), 'user-saveurs-de-dakar');
    await waitFor(() => expect(other.list).toHaveBeenCalled());
    expect(screen.queryByText('Pour Aïssatou.')).toBeNull();
    await act(() => useSessionStore.getState().signOut());

    const visitor = await open((db) => warn(db, 'Pour Aïssatou.'), null);
    expect(visitor.list).not.toHaveBeenCalled();

    const { db } = demoApi();
    const admin = await open(() => {}, db.data.users.find((u) => u.isAdmin)!.id);
    expect(admin.list).not.toHaveBeenCalled();
  });
});
