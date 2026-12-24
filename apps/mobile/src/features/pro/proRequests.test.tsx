import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import ProConversationRoute from '../../../app/pro/conversations/[id]';
import ProRequestRoute from '../../../app/pro/demande/[id]';
import ProRequestsTab from '../../../app/pro/(tabs)/demandes';
import DashboardTab from '../../../app/pro/(tabs)/index';
import ProMessagesTab from '../../../app/pro/(tabs)/messages';
import { useSessionStore } from '@/stores/session';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../navigation/tabBarStore';
import { clientName } from './clientName';
import { ProTabsLayout } from './ProTabsLayout';

const Empty = () => null;
const routes = {
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': DashboardTab,
  'pro/(tabs)/demandes': ProRequestsTab,
  'pro/(tabs)/messages': ProMessagesTab,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': Empty,
  'pro/demande/[id]': ProRequestRoute,
  'pro/conversations/[id]': ProConversationRoute,
};

/** Ouvre une adresse de l'espace pro, connecté comme le prestataire de démo (Saveurs de Dakar). */
async function open(initialUrl: string, prepare?: (db: MockDb) => void) {
  const ctx = demoApi();
  prepare?.(ctx.db);
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

/** Les demandes reçues par le prestataire de démo, et la plus urgente à traiter. */
function received(db: MockDb) {
  const provider = db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  const requests = db.data.quoteRequests.filter((r) => r.providerId === provider.id);
  const pending = requests
    .filter((r) => r.status === 'pending')
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt))[0]!;
  const nameOf = (clientId: string) => {
    const user = db.data.users.find((u) => u.id === clientId)!;
    return clientName({ firstName: user.firstName, lastNameInitial: `${user.lastName[0]}.` });
  };
  return { provider, requests, pending, nameOf };
}

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  jest.useRealTimers();
});

describe('Demandes reçues et messagerie pro (lot M14a)', () => {
  it('liste les demandes reçues au nom des clients, puis ouvre le détail', async () => {
    const { db } = await open('/pro/demandes');
    const { pending, nameOf } = received(db);
    await fireEvent.press(
      await screen.findByRole('button', { name: new RegExp(` · ${nameOf(pending.clientId)}, `) }),
    );
    expect(screen).toHavePathname(`/pro/demande/${pending.id}`);
    expect(await screen.findByText('Son message')).toBeOnTheScreen();
    expect(screen.getByText(pending.message)).toBeOnTheScreen();
  });

  it('une demande du tableau de bord ouvre son détail', async () => {
    const { db } = await open('/pro');
    const { pending, nameOf } = received(db);
    await fireEvent.press(
      await screen.findByRole('button', { name: new RegExp(` · ${nameOf(pending.clientId)}, `) }),
    );
    expect(screen).toHavePathname(`/pro/demande/${pending.id}`);
  });

  it('messagerie côté pro : la liste au nom des clients, puis répondre', async () => {
    const { db: seed } = demoApi();
    const { pending, nameOf } = received(seed);
    const conversation = seed.data.conversations.find((c) => c.quoteRequestId === pending.id)!;
    const name = nameOf(pending.clientId);

    const { db } = await open('/pro/messages');
    await fireEvent.press(
      (await screen.findAllByRole('button', { name: new RegExp(`^${name}, `) }))[0]!,
    );
    expect(screen).toHavePathname(`/pro/conversations/${conversation.id}`);
    expect(await screen.findByLabelText(`Conversation avec ${name}`)).toBeOnTheScreen();

    await fireEvent.changeText(await screen.findByLabelText('Ton message'), 'Avec plaisir !');
    await press('Envoyer');
    expect(await screen.findByLabelText(/^Avec plaisir !/)).toBeOnTheScreen();
    expect(db.data.messages.at(-1)).toMatchObject({
      conversationId: conversation.id,
      senderId: DEMO_PROVIDER_ID,
      body: 'Avec plaisir !',
    });
  });

  it('un devis envoyé s’affiche dans le fil, sans les boutons du client', async () => {
    const { db: seed } = demoApi();
    const { requests } = received(seed);
    const quoted = requests.find((r) => r.status === 'quoted')!;
    const conversation = seed.data.conversations.find((c) => c.quoteRequestId === quoted.id)!;
    await open(`/pro/conversations/${conversation.id}`);
    expect(await screen.findByText(/^Devis v\d/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Accepter le devis' })).toBeNull();
  });
});
