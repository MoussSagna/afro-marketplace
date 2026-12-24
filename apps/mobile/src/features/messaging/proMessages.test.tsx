import type { QuoteRequest } from '@afro/common';
import { DEMO_PROVIDER_ID, type MockDb } from '@afro/common/mocks';
import { act, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import ProMessagesTab from '../../../app/pro/(tabs)/messages';
import ProConversationRoute from '../../../app/pro/conversations/[id]';
import { useSessionStore } from '@/stores/session';
import { useToastStore } from '@/stores/toasts';
import { demoApi, testProviders } from '@/test/demoApi';
import { useTabBarStore } from '../navigation/tabBarStore';
import { ProTabsLayout } from '../pro/ProTabsLayout';

const Empty = () => null;
const routes = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  'pro/(tabs)/_layout': ProTabsLayout,
  'pro/(tabs)/index': Empty,
  'pro/(tabs)/demandes': Empty,
  'pro/(tabs)/messages': ProMessagesTab,
  'pro/(tabs)/agenda': Empty,
  'pro/(tabs)/profil': Empty,
  'pro/conversations/[id]': ProConversationRoute,
  'pro/demande/[id]': Empty,
  'pro/devis/[id]': Empty,
};

/** Les demandes reçues par le prestataire de démo, avec leur conversation. */
function received(db: MockDb) {
  const provider = db.data.providers.find((p) => p.userId === DEMO_PROVIDER_ID)!;
  return db.data.quoteRequests
    .filter((r) => r.providerId === provider.id)
    .map((request) => ({
      request,
      conversation: db.data.conversations.find((c) => c.quoteRequestId === request.id)!,
    }));
}
const withStatus = (db: MockDb, status: QuoteRequest['status']) =>
  received(db).filter(({ request }) => request.status === status);

async function open(initialUrl: string) {
  const ctx = demoApi();
  const user = ctx.db.data.users.find((u) => u.id === DEMO_PROVIDER_ID)!;
  await act(() => useSessionStore.getState().signIn({ user, token: `demo:${user.id}` }));
  await renderRouter(routes, { initialUrl, wrapper: testProviders(ctx.api) });
  return ctx;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const rows = () =>
  within(screen.getByLabelText('Conversations')).queryAllByRole('button', { name: /, / });

afterEach(() => {
  useTabBarStore.setState({ collapsed: false });
  useSessionStore.setState({ user: null, token: null });
  useToastStore.setState({ toasts: [] });
  jest.useRealTimers();
});

describe('Messages du prestataire (M-24, sprint T6)', () => {
  it('la recherche est toujours là, « Demandes » garde celles à traiter, avec leur état', async () => {
    const { db } = await open('/pro/messages');
    const pending = withStatus(db, 'pending').length;
    expect(pending).toBeGreaterThan(0);

    expect(await screen.findByLabelText('Rechercher un client')).toBeOnTheScreen();
    await fireEvent.press(await screen.findByRole('tab', { name: `Demandes (${pending})` }));
    expect(rows()).toHaveLength(pending);
    for (const row of rows())
      expect(row.props.accessibilityLabel).toMatch(/, (À traiter|Expire bientôt) · /);

    await fireEvent.press(screen.getByRole('tab', { name: 'Réservations' }));
    for (const row of rows()) expect(row.props.accessibilityLabel).toMatch(/, Réservée · /);
  });

  it('demande à traiter : l’événement en haut, « Faire un devis », et ce que le client demande', async () => {
    const { request, conversation } = withStatus(demoApi().db, 'pending')[0]!;
    await open(`/pro/conversations/${conversation.id}`);

    const strip = within(await screen.findByTestId('request-status-strip'));
    expect(strip.getByText('Demande à traiter')).toBeOnTheScreen();
    expect(
      await screen.findByRole('button', { name: /^Demande de devis reçue, / }),
    ).toBeOnTheScreen();
    await fireEvent.press(strip.getByRole('button', { name: 'Faire un devis' }));
    expect(screen).toHavePathname(`/pro/devis/${request.id}`);
  });

  it('devis envoyé : le bandeau dit son montant et ouvre la demande', async () => {
    const { request, conversation } = withStatus(demoApi().db, 'quoted')[0]!;
    await open(`/pro/conversations/${conversation.id}`);
    const strip = within(await screen.findByTestId('request-status-strip'));
    expect(strip.getByText(/^Devis envoyé : .*€$/)).toBeOnTheScreen();
    await fireEvent.press(strip.getByRole('button', { name: 'Voir la demande' }));
    expect(screen).toHavePathname(`/pro/demande/${request.id}`);
  });

  it('menu « ⋮ » : marquée non lue, on revient à la liste et elle le reste', async () => {
    const { conversation } = withStatus(demoApi().db, 'pending')[0]!;
    const { db } = await open(`/pro/conversations/${conversation.id}`);
    const stored = () => db.data.conversations.find((c) => c.id === conversation.id)!;
    await screen.findByTestId('request-status-strip');
    await waitFor(() => expect(stored().unreadCountProvider).toBe(0));

    await press('Options de la conversation');
    const menu = within(screen.getByTestId('bottom-sheet-modal'));
    expect(menu.getByRole('button', { name: 'Voir la demande' })).toBeOnTheScreen();
    await fireEvent.press(menu.getByRole('button', { name: 'Marquer comme non lue' }));
    await waitFor(() => expect(screen).toHavePathname('/pro/messages'));
    expect(await screen.findByRole('tab', { name: /^Non lus \(\d+\)$/ })).toBeOnTheScreen();

    const state = () =>
      db.data.conversationStates.find(
        (c) => c.conversationId === conversation.id && c.userId === DEMO_PROVIDER_ID,
      );
    expect(state()?.markedUnread).toBe(true);
  });

  it('menu « ⋮ » : archiver range la conversation et revient à la liste', async () => {
    const { conversation } = withStatus(demoApi().db, 'pending')[0]!;
    await open(`/pro/conversations/${conversation.id}`);
    await screen.findByTestId('request-status-strip');
    await press('Options de la conversation');
    await fireEvent.press(
      within(screen.getByTestId('bottom-sheet-modal')).getByRole('button', { name: 'Archiver' }),
    );
    await waitFor(() => expect(screen).toHavePathname('/pro/messages'));
    await fireEvent.press(await screen.findByRole('tab', { name: 'Archivées' }));
    await waitFor(() => expect(rows()).toHaveLength(1));
  });
});
