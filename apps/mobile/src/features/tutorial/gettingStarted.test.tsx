import { DEMO_CLIENT_ID, DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import CompteRoute from '../../../app/(tabs)/compte';
import { i18n } from '@/i18n';
import { useFavoritesStore } from '@/stores/favorites';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { DashboardScreen } from '../pro/dashboard/DashboardScreen';

const Empty = () => null;
const account = (db: MockDb, id: string) => db.data.users.find((u) => u.id === id)!;
const profile = (db: MockDb) => db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;

async function open(
  initialUrl: string,
  id: string,
  prepare: (db: MockDb) => void,
  { isNew = true, broken = false } = {},
) {
  const ctx = demoApi();
  prepare(ctx.db);
  account(ctx.db, id).gettingStartedPending = isNew;
  if (broken) jest.spyOn(ctx.api, 'listEvents').mockRejectedValue(new Error('réseau'));
  await act(() =>
    useSessionStore.getState().signIn({ user: { ...account(ctx.db, id) }, token: `demo:${id}` }),
  );
  await renderRouter(
    {
      _layout: () => <Stack screenOptions={{ headerShown: false }} />,
      index: Empty,
      compte: CompteRoute,
      favoris: Empty,
      'evenements/nouveau': Empty,
      'pro/index': () => <DashboardScreen />,
      'pro/agenda': Empty,
      'pro/inscription': Empty,
    },
    { initialUrl, wrapper: testProviders(ctx.api) },
  );
  return ctx;
}

/** Un client neuf : rien de fait, sauf ce que le test demande de garder. */
function openClient({
  keep = false,
  ...options
}: { keep?: boolean; isNew?: boolean; broken?: boolean } = {}) {
  return open(
    '/compte',
    DEMO_CLIENT_ID,
    ({ data }) => {
      if (keep) return;
      data.events = data.events.filter((e) => e.clientId !== DEMO_CLIENT_ID);
      data.quoteRequests = data.quoteRequests.filter((r) => r.clientId !== DEMO_CLIENT_ID);
    },
    options,
  );
}

function openProvider(status: 'draft' | 'pending_review' | 'published' | 'paused') {
  return open('/pro', DEMO_PROVIDER_ID, (db) => {
    profile(db).status = status;
    db.data.unavailabilities = db.data.unavailabilities.filter(
      (u) => u.providerId !== profile(db).id || u.reason !== 'manual',
    );
  });
}

const card = async () => within(await screen.findByTestId('getting-started'));
const noCard = () => expect(screen.queryByTestId('getting-started')).toBeNull();
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

afterEach(async () => {
  jest.restoreAllMocks();
  await act(() => {
    useFavoritesStore.getState().clear();
    useSessionStore.getState().signOut();
  });
  await i18n.changeLanguage('fr');
});

describe('Carte « Premiers pas » du client, dans « Mon compte »', () => {
  it('compte neuf : 1 sur 4, et « Créer » ouvre la création d’événement', async () => {
    await openClient();
    const steps = await card();
    expect(steps.getByText('1 sur 4')).toBeOnTheScreen();
    expect(steps.getAllByTestId(/^step-/)).toHaveLength(4);
    expect(steps.getByLabelText('Créer ton compte (fait)')).toBeOnTheScreen();
    // Le devis attend un premier favori.
    expect(screen.queryByRole('button', { name: /^Mes favoris/ })).toBeNull();
    await press('Créer : Créer ton événement');
    expect(screen).toHavePathname('/evenements/nouveau');
  });

  it('un favori gardé : l’étape se coche, et le devis part de ses favoris', async () => {
    await openClient();
    await card();
    await act(() => useFavoritesStore.getState().toggle('p1'));
    expect(screen.getByText('2 sur 4')).toBeOnTheScreen();
    await press('Mes favoris : Demander ton premier devis');
    expect(screen).toHavePathname('/favoris');
  });

  it('« Masquer » : partie tout de suite, et retenu dans le compte', async () => {
    const { db } = await openClient();
    await card();
    await press('Masquer les premiers pas');
    noCard();
    await waitFor(() => expect(account(db, DEMO_CLIENT_ID).gettingStartedPending).toBe(false));
  });

  it('les 4 étapes faites : elle disparaît pour de bon', async () => {
    const { db } = await openClient({ keep: true });
    expect((await card()).getByText('3 sur 4')).toBeOnTheScreen();
    await act(() => useFavoritesStore.getState().toggle('p1'));
    noCard();
    await waitFor(() => expect(account(db, DEMO_CLIENT_ID).gettingStartedPending).toBe(false));
  });

  it('un compte d’avant ne la voit pas', async () => {
    await openClient({ isNew: false });
    expect(screen.getByRole('button', { name: /Mes demandes/ })).toBeOnTheScreen();
    expect(screen.queryByLabelText('Chargement des premiers pas')).toBeNull();
    noCard();
  });

  it('événements impossibles à charger : pas de carte, le reste marche', async () => {
    await openClient({ broken: true });
    await waitFor(() => expect(screen.queryByLabelText('Chargement des premiers pas')).toBeNull());
    noCard();
    expect(screen.getByRole('button', { name: /Mes demandes/ })).toBeOnTheScreen();
  });

  it('en anglais', async () => {
    await i18n.changeLanguage('en');
    await openClient();
    expect((await card()).getByText('1 of 4')).toBeOnTheScreen();
  });
});

describe('Carte « Premiers pas » du prestataire, au tableau de bord', () => {
  it('page à compléter : à la place du bandeau, et mène à l’inscription', async () => {
    await openProvider('draft');
    expect((await card()).getByText('1 sur 4')).toBeOnTheScreen();
    expect(screen.queryByText(i18n.t('pro.banner.draft'))).toBeNull();
    await press('Continuer : Compléter ta page');
    expect(screen).toHavePathname('/pro/inscription');
  });

  it('en relecture : 2 sur 4 ; masquée, le bandeau revient', async () => {
    await openProvider('pending_review');
    expect((await card()).getByText('2 sur 4')).toBeOnTheScreen();
    await press('Masquer les premiers pas');
    noCard();
    expect(screen.getByText(i18n.t('pro.banner.pending_review'))).toBeOnTheScreen();
  });

  it('en ligne : il reste à bloquer ses jours, dans l’agenda', async () => {
    await openProvider('published');
    expect((await card()).getByText('3 sur 4')).toBeOnTheScreen();
    await press('Agenda : Bloquer tes jours indisponibles');
    expect(screen).toHavePathname('/pro/agenda');
  });

  it('profil en pause : le bandeau, pas la carte', async () => {
    await openProvider('paused');
    expect(await screen.findByText(i18n.t('pro.banner.paused'))).toBeOnTheScreen();
    noCard();
  });
});
