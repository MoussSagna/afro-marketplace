import type { ProviderProfile, QuoteRequest } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../../navigation/tabBarStore';
import { ProTabsLayout } from '../ProTabsLayout';
import { ProRequestsScreen } from './ProRequestsScreen';

const Empty = () => null;
/** La date du jour de la base de démo des tests (demoApi). */
const NOW = new Date('2026-11-23T10:00:00Z');
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': Empty,
  'pro/(tabs)/demandes': () => <ProRequestsScreen now={NOW} />,
  'pro/(tabs)/messages': Empty,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': Empty,
  'pro/demande/[id]': Empty,
  'pro/devis/[id]': Empty,
  'pro/conversations/[id]': Empty,
};

/** Deux demandes à traiter (Paris bientôt expirée, Lyon toute nouvelle) et un devis envoyé. */
const CASES: Partial<QuoteRequest>[] = [
  {
    status: 'pending',
    eventType: 'wedding',
    eventCity: 'Lyon',
    eventDate: '2027-06-12',
    createdAt: '2026-11-22T10:00:00Z',
    expiresAt: '2026-11-29T10:00:00Z',
    budgetMin: 300_000,
    budgetMax: 450_000,
  },
  {
    status: 'pending',
    eventType: 'birthday',
    eventCity: 'Paris',
    eventDate: '2026-12-05',
    createdAt: '2026-11-17T18:00:00Z',
    expiresAt: '2026-11-24T18:00:00Z',
    budgetMin: undefined,
    budgetMax: undefined,
  },
  { status: 'quoted', eventCity: 'Lille', eventDate: '2027-01-10' },
];

async function open(
  prepare: (db: MockDb, mine: QuoteRequest[], provider: ProviderProfile) => void = () => undefined,
) {
  const ctx = demoApi();
  const provider = ctx.db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  const mine = ctx.db.data.quoteRequests.filter((r) => r.providerId === provider.id);
  mine.forEach((request, i) => Object.assign(request, CASES[i] ?? { status: 'declined' }));
  prepare(ctx.db, mine, provider);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl: '/pro/demandes', wrapper: testProviders(ctx.api) });
  return { ...ctx, mine };
}

const cards = () => screen.getAllByTestId('request-card');
const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Demandes reçues du prestataire (M-24, comme le site)', () => {
  it('à traiter : la plus urgente d’abord, avec son état, son budget et ses actions', async () => {
    const { mine } = await open();
    expect(await screen.findByText('2 demandes · délai le plus court')).toBeOnTheScreen();
    expect(cards()).toHaveLength(2);
    expect(cards()[0]).toHaveAccessibleName(
      /^Anniversaire · .*Paris.*Expire dans 1 j, Budget non précisé$/,
    );
    expect(cards()[1]).toHaveAccessibleName(/^Mariage · .*Lyon.*Nouvelle, 3\s000\s€ à 4\s500\s€$/);

    await fireEvent.press(screen.getAllByRole('button', { name: /^Faire un devis à / })[0]!);
    expect(screen).toHavePathname(`/pro/devis/${mine[1]!.id}`);
  });

  it('« Message » ouvre la conversation de la demande', async () => {
    const { db, mine } = await open();
    await screen.findByText(/^2 demandes/);
    await fireEvent.press(screen.getAllByRole('button', { name: /^Écrire à / })[0]!);
    const conversation = db.data.conversations.find((c) => c.quoteRequestId === mine[1]!.id)!;
    expect(screen).toHavePathname(`/pro/conversations/${conversation.id}`);
  });

  it('les onglets : devis envoyés sans actions, un onglet vide le dit', async () => {
    await open();
    await fireEvent.press(await screen.findByRole('tab', { name: 'Devis envoyés, 1 demande' }));
    expect(cards()).toHaveLength(1);
    expect(cards()[0]).toHaveAccessibleName(/Lille.*Devis envoyé/);
    expect(screen.queryByRole('button', { name: /^Faire un devis/ })).toBeNull();
    await fireEvent.press(screen.getByRole('tab', { name: 'Acceptées, 0 demande' }));
    expect(screen.getByText('Pas encore de devis accepté.')).toBeOnTheScreen();
  });

  it('la recherche filtre par ville, type ou client, puis s’efface', async () => {
    await open();
    await fireEvent.changeText(await screen.findByLabelText('Client, ville, type…'), 'mariage');
    expect(cards()).toHaveLength(1);
    await fireEvent.changeText(screen.getByLabelText('Client, ville, type…'), 'Bordeaux');
    expect(screen.getByText('Aucune demande ne correspond à ta recherche.')).toBeOnTheScreen();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Effacer la recherche' }).at(-1)!);
    expect(cards()).toHaveLength(2);
  });

  it('« Filtrer et trier » : le nombre annoncé, puis la date et le tri s’appliquent', async () => {
    await open();
    await screen.findByText(/^2 demandes/);
    await press('Filtrer et trier');
    await fireEvent.press(screen.getByRole('radio', { name: 'Plus récentes' }));
    // Rien ne bouge dans la liste avant de valider.
    expect(screen.getByText('2 demandes · délai le plus court')).toBeOnTheScreen();
    await press('Voir 2 demandes');
    expect(cards()[0]).toHaveAccessibleName(/Lyon/);

    await press('Filtrer et trier (filtres actifs)');
    await fireEvent.press(screen.getByRole('radio', { name: 'Dans les 30 jours' }));
    await press('Voir 1 demande');
    expect(cards()).toHaveLength(1);
    expect(cards()[0]).toHaveAccessibleName(/Paris/);

    await press('Filtrer et trier (filtres actifs)');
    await press('Réinitialiser');
    await press('Voir 2 demandes');
    expect(screen.getByText('2 demandes · délai le plus court')).toBeOnTheScreen();
  });

  it('en descendant, la recherche devient une icône, qui la rouvre', async () => {
    await open();
    await screen.findByText(/^2 demandes/);
    expect(screen.queryByRole('button', { name: 'Chercher une demande' })).toBeNull();
    await act(() => useTabBarStore.getState().collapse());
    await press('Chercher une demande');
    expect(useTabBarStore.getState().collapsed).toBe(false);
    expect(screen.getByLabelText('Client, ville, type…')).toHaveProp('autoFocus', true);
  });

  it('l’astuce mène aux demandes refusées ou expirées', async () => {
    const { mine } = await open();
    await screen.findByText('Astuce : réponds vite');
    await press('Voir les demandes refusées ou expirées');
    const closed = mine.length - CASES.length;
    expect(
      screen.getByRole('tab', { name: new RegExp(`^Refusées ou expirées, ${closed} `) }),
    ).toBeSelected();
  });

  it('sans aucune demande : un message, ni recherche ni onglets', async () => {
    await open((db, mine) => {
      const ids = new Set(mine.map((r) => r.id));
      db.data.bookings = db.data.bookings.filter((b) => !ids.has(b.quoteRequestId));
      db.data.quoteRequests = db.data.quoteRequests.filter((r) => !ids.has(r.id));
    });
    expect(await screen.findByText('Pas encore de demande reçue')).toBeOnTheScreen();
    expect(screen.queryByTestId('requests-header')).toBeNull();
  });
});
