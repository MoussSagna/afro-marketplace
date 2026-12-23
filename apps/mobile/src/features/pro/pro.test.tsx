import {
  DEMO_CLIENT_ID,
  DEMO_NEW_PROVIDER_ID,
  DEMO_PROVIDER_ID,
  type MockDb,
} from '@afro/common/mocks';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';
import AccountTab from '../../../app/(tabs)/compte';
import HomeTab from '../../../app/(tabs)/index';
import ProAgendaTab from '../../../app/pro/(tabs)/agenda';
import ProRequestsTab from '../../../app/pro/(tabs)/demandes';
import ProAccountRoute from '../../../app/pro/compte';
import ProLayout from '../../../app/pro/_layout';
import RequestsRoute from '../../../app/demandes';
import DashboardTab from '../../../app/pro/(tabs)/index';
import ProMessagesTab from '../../../app/pro/(tabs)/messages';
import ProProfileTab from '../../../app/pro/(tabs)/profil';
import { siteUrl } from '@/lib/site';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { ClientTabsLayout } from '../navigation/ClientTabsLayout';
import { useTabBarStore } from '../navigation/tabBarStore';
import { ProTabsLayout } from './ProTabsLayout';
import { requestsToHandle } from './requestUrgency';

const Empty = () => null;
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  '(tabs)/_layout': ClientTabsLayout,
  '(tabs)/index': HomeTab,
  demandes: RequestsRoute,
  '(tabs)/messages': Empty,
  '(tabs)/compte': AccountTab,
  'pro/_layout': ProLayout,
  'pro/compte': ProAccountRoute,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': DashboardTab,
  'pro/(tabs)/demandes': ProRequestsTab,
  'pro/(tabs)/messages': ProMessagesTab,
  'pro/(tabs)/agenda': ProAgendaTab,
  'pro/(tabs)/profil': ProProfileTab,
};

async function open(initialUrl: string, userId: string, prepare?: (db: MockDb) => void) {
  const ctx = demoApi();
  prepare?.(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === userId)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

/** Ce que le tableau de bord doit montrer pour le prestataire de démo (Saveurs de Dakar). */
function expected(db: MockDb) {
  const provider = db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  const requests = db.data.quoteRequests.filter((r) => r.providerId === provider.id);
  const upcoming = db.data.bookings.filter(
    (b) => b.providerId === provider.id && b.status === 'confirmed' && b.eventDate >= '2026-11-23',
  );
  return { provider, pending: requests.filter((r) => r.status === 'pending'), upcoming };
}

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('Espace prestataire (lot M13, comptes séparés V2-1a)', () => {
  it('un prestataire ouvre l’app sur son tableau de bord, avec sa barre brune', async () => {
    const { db } = await open('/', DEMO_PROVIDER_ID);
    const { provider, pending, upcoming } = expected(db);

    expect(screen).toHavePathname('/pro');
    expect(screen.getByTestId('glass-tab-bar-pro')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Tableau', selected: true })).toBeOnTheScreen();

    expect(await screen.findByText(provider.displayName)).toBeOnTheScreen();
    expect(screen.getByText('En ligne')).toBeOnTheScreen();
    const label = pending.length > 1 ? 'demandes à traiter' : 'demande à traiter';
    expect(screen.getByLabelText(`${pending.length} ${label}`)).toBeOnTheScreen();
    const bookings = upcoming.length > 1 ? 'réservations à venir' : 'réservation à venir';
    expect(screen.getByLabelText(`${upcoming.length} ${bookings}`)).toBeOnTheScreen();
    expect(
      screen.getByLabelText(new RegExp(`note \\(${provider.ratingCount} avis\\)$`)),
    ).toBeOnTheScreen();
  });

  it('liste les demandes à traiter (la plus urgente d’abord) et les prochaines dates', async () => {
    const { db } = await open('/pro', DEMO_PROVIDER_ID);
    const { pending, upcoming } = expected(db);
    await screen.findByText('À traiter');

    const rows = screen.getAllByLabelText(/, (Nouveau|Expire .+)$/);
    expect(rows).toHaveLength(Math.min(pending.length, 5));
    const first = requestsToHandle(pending.map((request) => ({ request })))[0]!;
    const client = db.data.users.find((u) => u.id === first.request.clientId)!;
    expect(rows[0]).toHaveAccessibleName(new RegExp(`^${client.firstName} `));

    for (const booking of upcoming.slice(0, 5)) {
      expect(screen.getByText(booking.eventAddress)).toBeOnTheScreen();
    }
  });

  it.each(['/compte', '/messages', '/demandes'])(
    'un prestataire qui ouvre %s (côté client) revient à son tableau de bord',
    async (url) => {
      await open(url, DEMO_PROVIDER_ID);
      expect(screen).toHavePathname('/pro');
      expect(screen.queryByTestId('glass-tab-bar')).toBeNull();
    },
  );

  it('Profil → « Mon compte » : pas de lien client, et se déconnecter ramène à la Recherche', async () => {
    await open('/pro', DEMO_PROVIDER_ID);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Profil' }));
    expect(await screen.findByRole('button', { name: 'Mon compte' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /mode client/ })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Mon compte' }));
    expect(screen).toHavePathname('/pro/compte');
    expect(screen.getByRole('button', { name: 'Mes informations' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Mes demandes' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Se déconnecter' }));
    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(screen.getByTestId('glass-tab-bar')).toBeOnTheScreen();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it('une cliente qui ouvre /pro revient à la Recherche, sans passage côté pro', async () => {
    await open('/pro', DEMO_CLIENT_ID);
    await waitFor(() => expect(screen).toHavePathname('/'));
    expect(screen.queryByTestId('glass-tab-bar-pro')).toBeNull();
  });

  it('une nouvelle prestataire sans profil : le créer sur le site, ou ouvrir son compte', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await open('/', DEMO_NEW_PROVIDER_ID);
    expect(await screen.findByText('Crée ton profil prestataire')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Créer mon profil sur le site' }));
    expect(openURL).toHaveBeenCalledWith(siteUrl('/pro/onboarding'));
    await fireEvent.press(screen.getByRole('button', { name: 'Mon compte' }));
    expect(screen).toHavePathname('/pro/compte');
    expect(await screen.findByRole('button', { name: 'Se déconnecter' })).toBeOnTheScreen();
  });
});
